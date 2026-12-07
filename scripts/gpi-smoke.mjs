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
const topic = sitemap.text.match(/\/days\/(\d{4}-\d{2}-\d{2})\/([a-z0-9-]+)/);
if (sitemap.status !== 200 || !topic) fail("sitemap has no topic");

const page = await get(`/days/${topic[1]}/${topic[2]}`);
if (page.status !== 200 || !page.text.includes("Chart")) fail(`topic ${topic[1]}/${topic[2]} ${page.status}`);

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

const country = sitemap.text.match(/\/days\/(\d{4}-\d{2}-\d{2})\/([a-z0-9-]+)\/([A-Z]{3})/);
if (!country) fail("sitemap has no country address");
const focused = await get(`/days/${country[1]}/${country[2]}/${country[3]}`);
if (focused.status !== 200 || focused.text.includes("Bad path")) {
  fail(`country ${country[1]}/${country[2]}/${country[3]} ${focused.status}`);
}

const early = await get("/?day=2026-11-23");
if (early.status !== 200 || !early.text.includes("23 November 2026")) fail("23 November missing");

const countryPage = await get("/countries/USA");
if (countryPage.status !== 200 || !countryPage.text.includes("United States (USA)")) {
  fail(`country data ${countryPage.status}`);
}

console.log(`smoke ok ${ny} ${topic[1]}/${topic[2]} ${country[3]}`);
