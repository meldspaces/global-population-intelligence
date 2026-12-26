import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { chromium, devices } from "playwright";

function formatRawValue(value, spec) {
  const body = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: spec.decimals,
    maximumFractionDigits: spec.decimals,
  });
  if (spec.code === "gdp_per_capita") return value < 0 ? `−$${body}` : `$${body}`;
  const signed = value < 0 ? `−${body}` : spec.diverging && value > 0 ? `+${body}` : body;
  return spec.unit ? `${signed} ${spec.unit}` : signed;
}

const base = process.env.GPI_CHART_URL || "http://127.0.0.1:8080/";

function loadJson(name) {
  return JSON.parse(readFileSync(new URL(`../src/lib/gpi/${name}`, import.meta.url), "utf8"));
}

function storedValue(code, iso, year) {
  const packs = ["warehouse.json", "drugs.json", "urban.json", "demographics.json", "migrant-stock.json", "idp.json", "published-additions.json"];
  for (const pack of packs) {
    const data = loadJson(pack);
    const point = (data.series?.[code]?.[iso] ?? []).find((row) => row[0] === year);
    if (point) return point[1];
  }
  return null;
}

function indicator(code) {
  const packs = ["warehouse.json", "drugs.json", "urban.json", "demographics.json", "migrant-stock.json", "idp.json", "published-additions.json"];
  for (const pack of packs) {
    const found = (loadJson(pack).indicators ?? []).find((item) => item.code === code);
    if (found) return found;
  }
  throw new Error(`missing indicator ${code}`);
}

async function reachable() {
  try {
    const response = await fetch(base, { signal: AbortSignal.timeout(3000) });
    return response.ok;
  } catch {
    return false;
  }
}

const CASES = [
  { name: "1 series", series: "gdp", compare: "", codes: ["gdp_per_capita"] },
  { name: "2 series", series: "gdp", compare: "fertility", codes: ["gdp_per_capita", "fertility_rate"] },
  { name: "3 series", series: "gdp", compare: "fertility,population", codes: ["gdp_per_capita", "fertility_rate", "population"] },
  {
    name: "5 series",
    series: "gdp",
    compare: "fertility,population,urban,high-tech",
    codes: ["gdp_per_capita", "fertility_rate", "population", "urban_population_share", "high_tech_export_share"],
  },
];

async function tooltipForYear(page, year) {
  const wrappers = page.locator(".recharts-wrapper");
  await wrappers.first().waitFor({ timeout: 20000 });
  const count = await wrappers.count();
  const collected = [];
  for (let index = 0; index < count; index += 1) {
    const wrapper = wrappers.nth(index);
    await wrapper.scrollIntoViewIfNeeded();
    const box = await wrapper.boundingBox();
    assert.ok(box, "chart has a box");
    let found = [];
    for (let x = box.x + box.width - 16; x >= box.x + 28; x -= 2) {
      const y = box.y + box.height * 0.5;
      await page.mouse.move(x, y);
      await page.waitForTimeout(30);
      const lines = await page.locator(".chart-tip p").allTextContents();
      if (lines[0] === String(year) && lines.length > 1) {
        found = lines;
        break;
      }
    }
    collected.push(...found);
  }
  return collected;
}

async function exercise(page, viewName) {
  for (const item of CASES) {
    for (const scale of ["raw", "index", "change"]) {
      const params = new URLSearchParams({ country: "USA", date: "2023", series: item.series });
      if (item.compare) params.set("compare", item.compare);
      if (scale !== "raw") params.set("scale", scale);
      await page.goto(`${base}?${params}`, { waitUntil: "networkidle", timeout: 60000 });
      await page.waitForSelector(".chart-frame", { timeout: 20000, state: "attached" });
      const pressed = await page.locator('[aria-label="Chart scale"] [aria-pressed="true"]').textContent();
      const expectedPress = scale === "raw" ? "Raw" : scale === "index" ? "Indexed" : "Change";
      assert.equal(pressed?.trim(), expectedPress, `${viewName} ${item.name} ${scale} pressed ${pressed}`);
      if (scale === "raw" && item.codes.length > 1) {
        const note = await page.locator(".chart-stack .fine").allTextContents();
        assert.equal(note.some((text) => /Indexed 0/.test(text)), false, `${viewName} ${item.name} raw stayed indexed`);
      }
      await page.locator(".chart-frame").scrollIntoViewIfNeeded();
      const lines = await tooltipForYear(page, 2023);
      assert.ok(lines.length > 1, `${viewName} ${item.name} ${scale} tooltip missing for 2023`);
      for (const code of item.codes) {
        const spec = indicator(code);
        const stored = storedValue(code, "USA", 2023);
        assert.ok(stored != null, `${code} USA 2023 stored`);
        const shown = formatRawValue(stored, {
          code,
          unit: spec.unit,
          decimals: spec.decimals,
          diverging: spec.scale === "diverging",
        });
        const hit = lines.find((line) => line.includes(spec.short) && line.includes(shown));
        assert.ok(hit, `${viewName} ${item.name} ${scale} ${code} tooltip ${JSON.stringify(lines)} missing ${shown} stored ${stored}`);
      }
    }
  }
}

test("chart tooltips match stored observations for 1, 2, 3, and 5 series", async (t) => {
  if (!(await reachable())) {
    t.skip("the app is not being served");
    return;
  }
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      executablePath: existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined,
      args: ["--no-sandbox"],
    });
  } catch (error) {
    t.skip(error instanceof Error ? error.message : String(error));
    return;
  }
  try {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await exercise(desktop, "desktop");
    await desktop.close();
    const phone = await browser.newPage({ ...devices["iPhone 14"] });
    await exercise(phone, "iPhone 14");
    await phone.close();
  } finally {
    await browser.close();
  }
});
