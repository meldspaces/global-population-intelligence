import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { chromium, devices } from "playwright";

const base = process.env.GPI_SCROLL_URL || "http://127.0.0.1:8080/";

async function reachable() {
  try {
    const response = await fetch(base, { signal: AbortSignal.timeout(3000) });
    return response.ok;
  } catch {
    return false;
  }
}

async function exercise(page) {
  await page.goto(base, { waitUntil: "load" });
  await page.locator(".maplibregl-canvas, .map-fallback").first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 480));
  await page.waitForTimeout(200);
  const loads = { n: 0 };
  page.on("load", () => {
    loads.n += 1;
  });
  const controls = [
    { name: "series ribbon", selector: ".ticker-card" },
    { name: "date slider", selector: ".timeline-range" },
    { name: "country search", selector: ".finder input" },
    { name: "map", selector: ".map-canvas" },
    { name: "topic pill", selector: ".topic-tab" },
  ];
  for (const control of controls) {
    const target = page.locator(control.selector).first();
    if ((await target.count()) === 0) continue;
    const before = await page.evaluate(() => window.scrollY);
    await page.evaluate((selector) => {
      const el = document.querySelector(selector);
      if (!el) return;
      const init = { bubbles: true, cancelable: true, view: window };
      el.dispatchEvent(new PointerEvent("pointerdown", init));
      if (el instanceof HTMLInputElement && el.type === "range") {
        el.value = String(Math.min(Number(el.max), Number(el.value) + 3));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new PointerEvent("pointerup", init));
      } else if (el instanceof HTMLInputElement) {
        el.focus({ preventScroll: true });
        el.dispatchEvent(new PointerEvent("pointerup", init));
      } else {
        el.dispatchEvent(new PointerEvent("pointerup", init));
        el.dispatchEvent(new MouseEvent("click", init));
      }
    }, control.selector);
    await page.waitForTimeout(600);
    const after = await page.evaluate(() => window.scrollY);
    assert.ok(Math.abs(after - before) < 4, `${control.name} moved scroll from ${before} to ${after}`);
    const navigations = await page.evaluate(() => performance.getEntriesByType("navigation").length);
    assert.equal(navigations, 1, `${control.name} reloaded the page`);
    assert.equal(loads.n, 0, `${control.name} triggered a full load`);
  }

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(200);
  const bottom = await page.evaluate(() => ({ y: window.scrollY, h: document.documentElement.scrollHeight }));
  await page.evaluate(() => {
    const cards = document.querySelectorAll(".ticker-card");
    const el = cards[1] || cards[0];
    if (!el) return;
    const init = { bubbles: true, cancelable: true, view: window };
    el.dispatchEvent(new PointerEvent("pointerdown", init));
    el.dispatchEvent(new MouseEvent("click", init));
  });
  await page.waitForTimeout(600);
  const afterRibbon = await page.evaluate(() => ({ y: window.scrollY, h: document.documentElement.scrollHeight }));
  assert.ok(Math.abs(afterRibbon.y - bottom.y) < 10, `bottom ribbon moved scroll from ${bottom.y} to ${afterRibbon.y}`);
  assert.ok(afterRibbon.h + 10 >= bottom.h, `page shrank from ${bottom.h} to ${afterRibbon.h}`);

  for (const name of ["Urban", "Opioids"]) {
    const before = await page.evaluate(() => window.scrollY);
    const clicked = await page.evaluate((label) => {
      const el = [...document.querySelectorAll("button.chip")].find((node) => node.textContent?.trim() === label);
      if (!el) return false;
      const init = { bubbles: true, cancelable: true, view: window };
      el.dispatchEvent(new PointerEvent("pointerdown", init));
      el.dispatchEvent(new MouseEvent("click", init));
      return true;
    }, name);
    if (!clicked) continue;
    await page.waitForTimeout(600);
    const after = await page.evaluate(() => window.scrollY);
    assert.ok(Math.abs(after - before) < 10, `${name} chip moved scroll from ${before} to ${after}`);
  }
}

test("filter controls keep the scroll position on a phone and a desktop", async (t) => {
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
      { name: "desktop", viewport: { width: 1280, height: 800 } },
      { name: "iPhone 14", ...devices["iPhone 14"] },
    ];
    for (const view of views) {
      const page = await browser.newPage({ viewport: view.viewport, userAgent: view.userAgent, isMobile: view.isMobile, hasTouch: view.hasTouch });
      await exercise(page);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});
