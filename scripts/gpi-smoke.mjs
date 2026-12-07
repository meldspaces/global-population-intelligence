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
if (health.status !== 200 || !health.text.includes('"ok"')) fail(`health ${health.status}`);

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
if (home.status !== 200 || !home.text.includes("Daily runs")) fail(`home ${home.status}`);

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

console.log(`smoke ok ${ny} ${country[2]} ${country[3]} ${country[1]}`);
