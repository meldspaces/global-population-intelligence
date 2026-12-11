import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { chromium, devices } from "playwright";

const base = process.env.GPI_SCROLL_URL || "http://127.0.0.1:8080";

async function reachable() {
  try {
    const response = await fetch(`${base}/?country=USA&date=2024&series=population`, { signal: AbortSignal.timeout(4000) });
    return response.ok;
  } catch {
    return false;
  }
}

test("the page advertises a chart image for a topic URL", async (t) => {
  if (!(await reachable())) {
    t.skip("the app is not being served");
    return;
  }
  const page = await fetch(`${base}/?country=UKR&date=2026-12-11&topic=ukraine-war&series=conflict&compare=fertility,migration`);
  const html = await page.text();
  assert.equal(page.status, 200);
  assert.match(html, /property="og:image"/);
  assert.match(html, /twitter:card" content="summary_large_image"/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /name="twitter:description"/);
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1] ?? "";
  assert.match(image, /\/api\/og\?/);
  const imageUrl = new URL(image, base);
  imageUrl.protocol = new URL(base).protocol;
  imageUrl.host = new URL(base).host;
  const png = await fetch(imageUrl);
  const bytes = Buffer.from(await png.arrayBuffer());
  assert.equal(png.status, 200);
  assert.match(png.headers.get("content-type") ?? "", /image\/png/);
  assert.equal(bytes[0], 0x89);
  assert.equal(bytes[1], 0x50);
});

test("three datasets stay in the address without moving the page", async (t) => {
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
      await page.goto(`${base}/?country=USA&date=2024&series=population`, { waitUntil: "networkidle" });
      await page.locator(".series-choice").first().waitFor({ timeout: 20000 });
      await page.evaluate(() => window.scrollTo(0, 640));
      await page.waitForTimeout(200);
      const before = await page.evaluate(() => window.scrollY);
      for (const label of ["Calories", "Conflict", "Life expectancy"]) {
        await page.evaluate((name) => {
          const button = [...document.querySelectorAll(".series-choice")].find((node) => node.textContent?.trim() === name);
          if (button instanceof HTMLElement) button.click();
        }, label);
        await page.waitForTimeout(200);
      }
      await page.waitForTimeout(400);
      const compare = new URL(page.url()).searchParams.get("compare") ?? "";
      assert.ok(compare.split(",").filter(Boolean).length >= 3, `${view.name} compare=${compare}`);
      const after = await page.evaluate(() => window.scrollY);
      assert.ok(Math.abs(after - before) < 10, `${view.name} scroll ${before} -> ${after}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});
