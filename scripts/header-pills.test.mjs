import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { chromium, devices } from "playwright";

test("header filter pills use one height and do not wrap", async () => {
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /\.param-chips\s*\{[^}]*height:\s*2\.25rem/);
  assert.match(css, /\.param-chips\s*\{[^}]*max-height:\s*2\.25rem/);
  assert.match(css, /\.param-chips li\s*\{[^}]*height:\s*1\.75rem/);
  assert.match(css, /\.param-chips li span\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(css, /\.param-chips li span\s*\{[^}]*text-overflow:\s*ellipsis/);
  assert.match(css, /\.topic-rail\s*\{[^}]*height:\s*2\.5rem/);
  assert.match(css, /\.topic-tab\s*\{[^}]*height:\s*2\.1rem/);
});

const base = process.env.GPI_SCROLL_URL || "http://127.0.0.1:8080/";

async function reachable() {
  try {
    const response = await fetch(base, { signal: AbortSignal.timeout(3000) });
    return response.ok;
  } catch {
    return false;
  }
}

test("topic selection resets filters and pills stay one height", async (t) => {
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
    const views = [
      { name: "desktop", viewport: { width: 1440, height: 900 } },
      { name: "iPhone 14", ...devices["iPhone 14"] },
    ];
    for (const view of views) {
      const page = await browser.newPage({
        viewport: view.viewport,
        userAgent: view.userAgent,
        isMobile: view.isMobile,
        hasTouch: view.hasTouch,
      });
      const start = `${base}?country=FRA,DEU&date=2026-12-07&series=homicide&compare=gdp&chart=scatter&q=paris&log=1&sort=interest`;
      await page.goto(start, { waitUntil: "networkidle" });
      await page.locator(".maplibregl-canvas, .map-fallback").first().waitFor({ timeout: 20000 });
      await page.locator(".topic-tab").first().waitFor({ timeout: 20000 });
      await page.locator(".param-chips li").first().waitFor({ timeout: 10000 });
      await page.waitForTimeout(400);
      const before = await page.evaluate(() => {
        const row = document.querySelector(".param-chips");
        const pills = [...document.querySelectorAll(".param-chips li")].map((node) => node.getBoundingClientRect().height);
        const tabs = [...document.querySelectorAll(".topic-tab")].map((node) => node.getBoundingClientRect().height);
        return {
          row: row ? row.getBoundingClientRect().height : 0,
          pills,
          tabs,
        };
      });
      assert.ok(before.pills.length >= 2, `${view.name} needs several filter pills`);
      assert.ok(before.pills.every((height) => Math.abs(height - before.pills[0]) < 1), `${view.name} pill heights ${before.pills.join(",")}`);
      assert.ok(before.tabs.length >= 1 && before.tabs.every((height) => Math.abs(height - before.tabs[0]) < 1), `${view.name} topic pills`);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(200);
      const scrolled = await page.evaluate(() => window.scrollY);
      await page.evaluate(() => {
        const el = document.querySelector(".topic-tab");
        if (el instanceof HTMLElement) el.click();
      });
      await page.waitForTimeout(900);
      const afterUrl = new URL(page.url());
      const params = afterUrl.searchParams;
      assert.equal(params.get("q"), null, `${view.name} kept search`);
      assert.equal(params.get("log"), null, `${view.name} kept log`);
      assert.equal(params.get("sort"), null, `${view.name} kept sort`);
      assert.equal(params.get("region"), null, `${view.name} kept region`);
      assert.notEqual(params.get("chart"), "scatter", `${view.name} kept scatter`);
      assert.notEqual(params.get("series"), "homicide", `${view.name} kept homicide`);
      assert.notEqual(params.get("country"), "FRA,DEU", `${view.name} kept the old countries`);
      assert.ok(params.get("topic"), `${view.name} did not select a topic`);
      assert.ok(params.get("country"), `${view.name} did not select countries`);
      assert.ok(params.get("series"), `${view.name} did not select a series`);
      assert.equal(params.get("chart"), "trend", `${view.name} chart ${params.get("chart")}`);
      assert.ok(params.get("date"), `${view.name} did not set a date`);
      const y = await page.evaluate(() => window.scrollY);
      assert.ok(Math.abs(y - scrolled) < 10, `${view.name} scroll moved from ${scrolled} to ${y}`);
      const after = await page.evaluate(() => {
        const row = document.querySelector(".param-chips");
        const pills = [...document.querySelectorAll(".param-chips li")].map((node) => node.getBoundingClientRect().height);
        return { row: row ? row.getBoundingClientRect().height : 0, pills };
      });
      assert.ok(Math.abs(after.row - before.row) < 1, `${view.name} row height changed from ${before.row} to ${after.row}`);
      assert.ok(after.pills.every((height) => Math.abs(height - before.pills[0]) < 1), `${view.name} pills after click ${after.pills.join(",")}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});
