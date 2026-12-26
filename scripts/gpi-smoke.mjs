const base = (process.env.GPI_URL || "https://global-population-intelligence-production.up.railway.app").replace(/\/$/, "");

async function get(path) {
  const response = await fetch(`${base}${path}`, { headers: { "user-agent": "gpi-smoke" } });
  return { status: response.status, text: await response.text() };
}

function fail(message) {
  console.error(`smoke fail: ${message}`);
  process.exit(1);
}

const health = await get("/api/health");
if (health.status !== 200 || !health.text.includes('"ok"') || !health.text.includes('"coverage"')) fail(`health ${health.status}`);

const rollup = await get("/api/rollup");
if (rollup.status !== 200) fail(`rollup ${rollup.status} ${rollup.text.slice(0, 180)}`);
const roll = JSON.parse(rollup.text);
if (!roll.day || !Array.isArray(roll.topics) || roll.topics.length < 1) fail("rollup has no topics");
if (typeof roll.seriesOnFile !== "number" || roll.seriesOnFile < 1) fail("rollup has no series");
if (!homeReady(roll)) fail("rollup topics missing a title");

function homeReady(body) {
  return body.topics.every((topic) => topic && topic.slug && topic.title);
}

const home = await get("/");
if (home.status !== 200 || !home.text.includes("Filter timeline") || !home.text.includes("Global Population Intelligence")) fail(`home ${home.status}`);

const sitemap = await get("/sitemap.xml");
if (sitemap.status !== 200 || !sitemap.text.includes("country=")) fail("sitemap has no topic address");
if (sitemap.text.includes("&amp;") === false && sitemap.text.includes("country=")) {
  /* query strings are escaped */
}
if (sitemap.text.includes("<loc>") && sitemap.text.includes("&date=") && !sitemap.text.includes("&amp;date=")) {
  fail("sitemap did not escape ampersands");
}

const daily = await get("/?country=ITA&date=2026-12-07&topic=aging-world-dependency");
if (daily.status !== 200 || !daily.text.includes("aging-world-dependency") && !daily.text.includes("Aging accelerates")) {
  fail(`daily deep link ${daily.status}`);
}
if (!daily.text.includes("Italy") && !daily.text.includes("ITA")) fail("daily deep link missing Italy");

const annual = await get("/?country=USA&date=1975");
if (annual.status !== 200 || !annual.text.includes("1975") || !annual.text.includes("United States")) {
  fail(`annual deep link ${annual.status}`);
}

const legacy = await get("/days/2026-12-07/aging-world-dependency/ITA");
if (legacy.status !== 200 || (!legacy.text.includes("Italy") && !legacy.text.includes("ITA"))) {
  fail(`legacy day redirect ${legacy.status}`);
}

const ny = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
const [year, month, date] = ny.split("-").map(Number);
const morning = new Date(Date.UTC(year, month - 1, date)).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
if (!home.text.includes(morning) && !home.text.includes(ny)) fail(`home is not on ${ny}`);
if (!home.text.includes("linkedin.com/in/thurin")) fail("footer missing");

const country = sitemap.text.match(/country=([A-Z]{3})&amp;date=(\d{4}-\d{2}-\d{2})&amp;topic=([a-z0-9-]+)/);
if (!country) fail("sitemap has no country address");
const focused = await get(`/?country=${country[1]}&date=${country[2]}&topic=${country[3]}`);
if (focused.status !== 200 || focused.text.includes("Bad path")) {
  fail(`country ${country[1]} ${country[2]} ${country[3]} ${focused.status}`);
}

const early = await get("/?date=2026-11-23");
if (early.status !== 200 || !early.text.includes("23 November 2026")) fail("23 November missing");

const countryPage = await get("/countries/USA");
if (countryPage.status !== 200 || !countryPage.text.includes("United States")) {
  fail(`country redirect ${countryPage.status}`);
}

if (roll.duplicates && (roll.duplicates.topicDays !== 0 || roll.duplicates.slugs !== 0)) {
  fail(`duplicate topics ${JSON.stringify(roll.duplicates)}`);
}

const combined = await get("/?country=USA,ITA&date=1975&topic=aging-world-dependency&region=US-FL&chart=area&series=population");
if (combined.status !== 200 || !combined.text.includes("1975") || !combined.text.includes("Aging accelerates")) {
  fail(`combined annual topic ${combined.status}`);
}
if (!combined.text.includes("region=US-FL") || !combined.text.includes("topic=aging-world-dependency")) {
  fail("combined annual topic dropped region or topic from the document");
}
const combinedDay = await get("/?country=ITA&date=2026-12-07&topic=aging-world-dependency&sort=interest");
if (combinedDay.status !== 200 || !combinedDay.text.includes("7 December 2026") || !combinedDay.text.includes("topic=aging-world-dependency")) {
  fail(`combined daily topic ${combinedDay.status}`);
}
if (!combined.text.includes("timeline-range") || !combined.text.includes("Play")) {
  fail("date slider is missing from the page");
}

if (process.env.GPI_BROWSER === "1") {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.GPI_CHROME || "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.goto(`${base}/?country=USA&date=1975&topic=aging-world-dependency&region=US-FL&chart=area`, { waitUntil: "domcontentloaded" });
  await page.locator(".timeline-range").waitFor({ timeout: 20000 });
  await page.waitForTimeout(800);
  const before = await page.locator("[data-date]").first().getAttribute("data-date");
  if (before !== "1975") fail(`slider readout ${before}`);
  if (!page.url().includes("topic=aging-world-dependency") || !page.url().includes("region=US-FL")) {
    fail(`deep link lost params ${page.url()}`);
  }
  await page.locator(".timeline-range").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(400);
  const afterKey = await page.locator("[data-date]").first().getAttribute("data-date");
  if (afterKey !== "1976") fail(`keyboard scrub ${afterKey}`);
  if (!page.url().includes("date=1976") || !page.url().includes("topic=aging-world-dependency") || !page.url().includes("region=US-FL")) {
    fail(`keyboard scrub url ${page.url()}`);
  }
  const yearText = (await page.locator(".year-control").allInnerTexts()).join(" | ");
  if (!yearText.includes("1976")) fail(`chart year did not follow the slider: ${yearText}`);
  await page.locator(".timeline-range").evaluate((node) => {
    const input = node;
    const next = Math.min(Number(input.max), Number(input.value) + 5);
    input.value = String(next);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("pointerup", { bubbles: true }));
  });
  await page.waitForTimeout(400);
  const dragged = await page.locator("[data-date]").first().getAttribute("data-date");
  if (dragged !== "1981") fail(`drag scrub ${dragged}`);
  if (!page.url().includes("date=1981") || !page.url().includes("topic=aging-world-dependency")) {
    fail(`drag scrub url ${page.url()}`);
  }
  await page.goBack();
  await page.waitForTimeout(300);
  if (!page.url().includes("date=1976")) fail(`back button ${page.url()}`);
  if (errors.length) fail(`page errors ${errors.join(" | ")}`);
  await browser.close();
  console.log("slider scrub ok 1975 -> 1976 -> 1981, topic and region kept");
}

await browserUx(base);
await performanceHold(base);

console.log(`smoke ok ${ny} ${country[2]} ${country[3]} ${country[1]}`);

async function performanceHold(base) {
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.log("performance smoke skipped: playwright is not installed");
    return;
  }
  const executablePath = process.env.GPI_CHROME || "/usr/bin/google-chrome";
  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await desktop.goto(`${base}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await desktop.waitForSelector(".series-ticker .ticker-card", { timeout: 20000 });
    await desktop.waitForTimeout(800);
    await desktop.evaluate(() => window.scrollTo(0, 480));
    await desktop.waitForTimeout(300);
    const desktopBefore = await desktop.evaluate(() => window.scrollY);
    await desktop.locator(".ticker-card").nth(1).click({ force: true }).catch(() => undefined);
    await desktop.waitForTimeout(400);
    const desktopAfter = await desktop.evaluate(() => window.scrollY);
    if (Math.abs(desktopAfter - desktopBefore) > 10) fail(`desktop scroll hold ${desktopBefore} -> ${desktopAfter}`);

    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    });
    const client = await mobile.context().newCDPSession(mobile);
    await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await mobile.goto(`${base}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await mobile.waitForSelector(".series-ticker .ticker-card", { timeout: 20000 });
    await mobile.waitForTimeout(800);
    await mobile.evaluate(() => window.scrollTo(0, 480));
    await mobile.waitForTimeout(300);
    const mobileBefore = await mobile.evaluate(() => window.scrollY);
    await mobile.locator(".ticker-card").nth(1).click({ force: true }).catch(() => undefined);
    await mobile.waitForTimeout(500);
    const mobileAfter = await mobile.evaluate(() => window.scrollY);
    if (Math.abs(mobileAfter - mobileBefore) > 10) fail(`mobile scroll hold ${mobileBefore} -> ${mobileAfter}`);
    const longTasks = await mobile.evaluate(() =>
      performance.getEntriesByType("longtask").map((entry) => Math.round(entry.duration)),
    );
    const worst = longTasks.length ? Math.max(...longTasks) : 0;
    if (worst >= 200) fail(`mobile long task ${worst}ms`);
    console.log(`performance ok desktop hold ${Math.abs(desktopAfter - desktopBefore)}px mobile hold ${Math.abs(mobileAfter - mobileBefore)}px longtask ${worst}ms`);
    await desktop.close();
    await mobile.close();
  } finally {
    await browser.close();
  }
}

async function browserUx(base) {
  let puppeteer;
  try {
    puppeteer = await import("puppeteer-core");
  } catch {
    console.log("ux browser skipped: puppeteer-core is not installed");
    return;
  }
  const executablePath = process.env.GPI_CHROME || "/usr/bin/google-chrome";
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath,
      headless: true,
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
    });
  } catch (error) {
    console.log(`ux browser skipped: ${error instanceof Error ? error.message : error}`);
    return;
  }
  try {
    const desktop = await browser.newPage();
    await desktop.setViewport({ width: 1440, height: 900 });
    const target = `${base}/?country=UKR,ROU&date=2026-12-07&series=temperature&chart=bars&sort=interest`;
    await desktop.goto(target, { waitUntil: "networkidle0", timeout: 60000 });
    await desktop.waitForSelector(".series-ticker .ticker-name", { timeout: 20000 });
    const desktopReport = await desktop.evaluate(measure);
    assertUx(desktopReport, "desktop");
    await desktop.evaluate(() => window.scrollTo(0, 640));
    const before = await desktop.evaluate(() => window.scrollY);
    await desktop.$eval(".ticker-card:not(.is-on)", (el) => {
      el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
      el.click();
    });
    await desktop.waitForFunction(() => location.search.includes("series=homicide"), { timeout: 8000 });
    await new Promise((resolve) => setTimeout(resolve, 400));
    const after = await desktop.evaluate(() => window.scrollY);
    if (Math.abs(after - before) > 2) fail(`ribbon click moved the page ${before} -> ${after}`);
    const focusBefore = after;
    await desktop.$eval(".finder input", (el) => {
      el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
      el.focus();
    });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const focusAfter = await desktop.evaluate(() => window.scrollY);
    if (Math.abs(focusAfter - focusBefore) > 2) fail(`country search moved the page ${focusBefore} -> ${focusAfter}`);

    const mobile = await browser.newPage();
    await mobile.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await mobile.goto(target, { waitUntil: "networkidle0", timeout: 60000 });
    await mobile.waitForSelector(".series-ticker .ticker-name", { timeout: 20000 });
    const mobileReport = await mobile.evaluate(measure);
    assertUx(mobileReport, "mobile");
    console.log(`ux browser ok header ${desktopReport.headerH}/${mobileReport.headerH}px`);
    await pinCountries(browser, base);
    await chartCheck(browser, base);
    await homeTopics(browser, base);
  } finally {
    await browser.close();
  }
}

async function pinCountries(browser, base) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${base}/?date=2023&series=population`, { waitUntil: "networkidle0", timeout: 60000 });
  await page.waitForSelector(".rank-panel button.pin-toggle", { timeout: 20000 });
  await page.evaluate(() => window.scrollTo(0, 520));
  const startY = await page.evaluate(() => window.scrollY);

  async function pinAt(index) {
    return page.evaluate((position) => {
      const button = document.querySelectorAll(".rank-panel button.pin-toggle")[position];
      const iso = button?.getAttribute("data-iso") ?? "";
      const name = button?.closest("tr")?.children[1]?.textContent ?? "";
      button?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
      button?.click();
      return { iso, name };
    }, index);
  }

  const first = await pinAt(0);
  await page.waitForFunction(
    (name) => [...document.querySelectorAll(".param-chips li span")].some((el) => el.textContent === name),
    { timeout: 8000 },
    first.name,
  );
  const afterFirst = await page.evaluate(() => window.scrollY);
  if (Math.abs(afterFirst - startY) > 2) fail(`pin moved the page ${startY} -> ${afterFirst}`);

  const second = await pinAt(1);
  await page.waitForFunction(() => document.querySelector(".country-compare"), { timeout: 8000 });
  const compared = await page.evaluate(() => {
    const table = document.querySelector(".country-compare");
    const heads = [...(table?.querySelectorAll("th") ?? [])].map((el) => el.textContent);
    return {
      heads,
      high: table?.querySelectorAll(".cmp-high").length ?? 0,
      low: table?.querySelectorAll(".cmp-low").length ?? 0,
    };
  });
  if (!compared.heads.includes(first.name) || !compared.heads.includes(second.name)) {
    fail(`comparison columns ${compared.heads.join("|")}`);
  }
  if (compared.high < 1 || compared.low < 1) fail("comparison does not mark a higher and lower figure");

  await page.evaluate((iso) => {
    const button = document.querySelector(`.rank-panel button.pin-toggle[data-iso="${iso}"]`);
    button?.click();
  }, first.iso);
  await page.waitForFunction(
    (name) => ![...document.querySelectorAll(".param-chips li span")].some((el) => el.textContent === name),
    { timeout: 8000 },
    first.name,
  );
  const zoom = await page.evaluate(() => document.querySelectorAll(".maplibregl-ctrl-zoom").length);
  if (zoom) fail("map zoom buttons returned");
  console.log(`pin ok ${first.name} + ${second.name}`);
  await page.close();
}

async function chartCheck(browser, base) {
  const target = `${base}/?country=UKR,RUS&date=2019&series=gdp&compare=alcohol&chart=trend`;
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(target, { waitUntil: "networkidle0", timeout: 60000 });
  await page.waitForSelector(".chart-panel .recharts-wrapper", { timeout: 20000 });
  await page.waitForFunction(() => {
    const text = document.querySelector(".chart-panel")?.textContent ?? "";
    return text.includes("Alcohol") && text.includes("GDP");
  }, { timeout: 15000 });
  const desktop = await page.evaluate(() => {
    const shell = document.querySelector(".shell");
    const panel = document.querySelector(".chart-panel");
    const style = getComputedStyle(shell);
    const content = shell.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const select = getComputedStyle(document.querySelector(".chart-tools .compare select"));
    return {
      href: location.href,
      gap: Math.abs(panel.getBoundingClientRect().width - content),
      radius: select.borderRadius,
      cites: document.querySelectorAll(".citation-list li").length,
      axes: document.querySelectorAll(".chart-panel .recharts-yAxis").length,
      pills: [...document.querySelectorAll(".param-chips li span")].map((el) => el.textContent),
    };
  });
  if (!desktop.href.includes("compare=alcohol") || !desktop.href.includes("series=gdp") || !desktop.href.includes("chart=trend")) {
    fail(`chart address ${desktop.href}`);
  }
  if (desktop.gap > 8) fail(`chart is not the content width (${desktop.gap}px off)`);
  if (desktop.radius !== "999px") fail(`compare menu radius ${desktop.radius}`);
  if (desktop.cites < 2) fail("chart sources are not separate lines");
  if (desktop.axes < 2) fail("compare series has no second axis");
  for (const name of ["Ukraine", "Russian Federation", "GDP / person", "Alcohol", "Trend"]) {
    if (!desktop.pills.includes(name)) fail(`chart pill missing ${name}: ${desktop.pills.join("|")}`);
  }
  await page.evaluate(() => {
    const button = document.querySelector('.chart-pins button[data-iso="RUS"]');
    button?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
    button?.click();
  });
  await page.waitForFunction(() => !(new URLSearchParams(location.search).get("country") || "").split(",").includes("RUS"), { timeout: 8000 });

  const mobile = await browser.newPage();
  await mobile.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await mobile.goto(target, { waitUntil: "networkidle0", timeout: 60000 });
  await mobile.waitForSelector(".chart-expand", { timeout: 20000 });
  const widths = await mobile.evaluate(() => ({
    panel: document.querySelector(".chart-panel").getBoundingClientRect().width,
    view: document.documentElement.clientWidth,
    expand: getComputedStyle(document.querySelector(".chart-expand")).display,
  }));
  if (Math.abs(widths.panel - widths.view) > 4) fail(`mobile chart is not edge to edge (${widths.panel} vs ${widths.view})`);
  if (widths.expand === "none") fail("mobile chart has no full screen control");
  await mobile.click(".chart-expand");
  const expanded = await mobile.evaluate(() => document.querySelector(".chart-panel").classList.contains("is-expanded"));
  if (!expanded) fail("full screen did not open");
  console.log("chart ok Ukraine + Russia, alcohol on a second axis");
  await page.close();
  await mobile.close();
}

async function homeTopics(browser, base) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${base}/?date=2026-12-07`, { waitUntil: "networkidle0", timeout: 60000 });
  await page.waitForSelector(".topic-rail .topic-tab, .empty-data", { timeout: 20000 });
  const home = await page.evaluate(() => {
    const tabs = [...document.querySelectorAll(".topic-rail .topic-tab span")].map((el) => el.textContent?.trim() ?? "");
    const lede = document.querySelector(".site-header .lede")?.textContent ?? "";
    const rollup = document.querySelector(".day-rollup")?.innerText ?? "";
    const colored = Number(document.querySelector(".map-frame")?.getAttribute("data-colored") ?? "0");
    const series = document.querySelector(".map-frame")?.getAttribute("data-series") ?? "";
    return { tabs, lede, rollup, colored, series };
  });
  const countryOnly = ["South Korea", "United States", "Italy", "India", "China", "Greece", "Moldova"];
  if (home.tabs.length && home.tabs.every((tab) => countryOnly.includes(tab))) {
    fail(`topic pills are countries: ${home.tabs.join("|")}`);
  }
  if (/\d{4}-\d{2}-\d{2}/.test(home.lede)) fail(`header summary has an ISO date: ${home.lede}`);
  for (const phrase of ["Tables on file", "Thin evidence", "Linked to a table", "Context only", "topics stored that day"]) {
    if (home.rollup.includes(phrase)) fail(`day rollup still says ${phrase}`);
  }
  if (!home.rollup.includes("Topics") || !home.rollup.includes("Sources cited") || !home.rollup.includes("X engagement")) {
    fail(`day rollup missing public stats: ${home.rollup.slice(0, 240)}`);
  }
  if (home.series !== "population") fail(`rollup map series ${home.series}`);
  if (home.colored < 150) fail(`rollup map colored ${home.colored} countries`);
  await page.goto(`${base}/?date=2026-12-07&series=homicide`, { waitUntil: "networkidle0", timeout: 60000 });
  await page.waitForFunction(() => document.querySelector(".map-frame")?.getAttribute("data-series") === "homicide_rate_per_100k", { timeout: 15000 });
  const homicide = await page.evaluate(() => Number(document.querySelector(".map-frame")?.getAttribute("data-colored") ?? "0"));
  if (homicide < 140) fail(`homicide map colored ${homicide}`);
  console.log(`home topics ok colored population ${home.colored} homicide ${homicide}`);
  await page.close();
}

function assertUx(report, label) {
  const chips = report.chips.join("|");
  for (const labelText of ["Ukraine", "Romania", "Temperature", "Rank", "Interest", "7 December 2026"]) {
    if (!report.chips.includes(labelText)) fail(`${label} pill missing ${labelText}: ${chips}`);
  }
  if (report.slugVisible) fail(`${label} shows a raw series slug`);
  if (report.picker) fail(`${label} repeats countries under the filter`);
  if (report.zoom) fail(`${label} still shows map zoom buttons`);
  if (report.sticky !== "sticky") fail(`${label} header is not sticky`);
  if (report.emptyInHeader) fail(`${label} empty note is inside the sticky header`);
  const headerLimit = label === "desktop" ? 160 : 240;
  if (report.headerH > headerLimit) fail(`${label} header is ${report.headerH}px`);
  if (label === "desktop") {
    const tops = [report.areas.readout, report.areas.timeline, report.areas.calendar, report.areas.filter].map((box) => box?.top ?? -1);
    if (tops.some((top) => top < 0) || Math.max(...tops) - Math.min(...tops) > 12) {
      fail(`${label} date controls are not on one row ${JSON.stringify(report.areas)}`);
    }
  }
  for (const name of ["Earthquake deaths", "Refugees by asylum"]) {
    const row = report.names.find((item) => item.text === name);
    if (!row) fail(`${label} ribbon missing ${name}`);
    if (row.nowrap !== "nowrap" || row.clipped) fail(`${label} ribbon clips ${name}`);
  }
  const clippedValue = report.values.find((item) => item.clipped);
  if (clippedValue) fail(`${label} ribbon value clips ${clippedValue.text}`);
  for (const scroller of report.scrollers) {
    if (scroller.scrollbarWidth !== "none") fail(`${label} scrollbar on ${scroller.cls}`);
  }
  if (report.calendar?.radius !== "999px" || report.finder?.radius !== "999px") {
    fail(`${label} calendar or country field is not a glass pill`);
  }
}

function measure() {
  const header = document.querySelector(".site-header");
  const names = [...document.querySelectorAll(".ticker-name")].map((el) => ({
    text: el.textContent,
    nowrap: getComputedStyle(el).whiteSpace,
    clipped: el.scrollWidth > el.clientWidth + 1,
  }));
  const values = [...document.querySelectorAll(".ticker-value")].map((el) => ({
    text: el.textContent,
    clipped: el.scrollWidth > el.clientWidth + 1,
  }));
  const scrollers = [...document.querySelectorAll(".series-ticker, .topic-rail, .param-chips, .chip-row, .table-wrap, .deck-scroll, .picker-panel, .flag-ribbon, .map-preview")].map((el) => ({
    cls: String(el.className).slice(0, 80),
    scrollbarWidth: getComputedStyle(el).scrollbarWidth,
  }));
  function box(sel) {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: Math.round(r.top), h: Math.round(r.height) };
  }
  function look(el) {
    if (!el) return null;
    return { radius: getComputedStyle(el).borderRadius };
  }
  return {
    headerH: Math.round(header?.getBoundingClientRect().height ?? 0),
    sticky: header ? getComputedStyle(header).position : "",
    chips: [...document.querySelectorAll(".param-chips li span")].map((el) => el.textContent),
    picker: !!document.querySelector(".picker-chips"),
    zoom: document.querySelectorAll(".maplibregl-ctrl-zoom, .maplibregl-ctrl-zoom-in").length,
    names,
    values,
    scrollers,
    calendar: look(document.querySelector(".day-calendar")),
    finder: look(document.querySelector(".finder input")),
    areas: {
      readout: box(".day-readout"),
      timeline: box(".timeline"),
      calendar: box(".day-calendar"),
      filter: box(".finder"),
    },
    emptyInHeader: !!header?.querySelector(".empty-data"),
    slugVisible: document.body.innerText.includes("temperature_anomaly"),
  };
}
