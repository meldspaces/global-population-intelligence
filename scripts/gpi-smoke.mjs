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

const home = await get("/");
if (home.status !== 200 || !home.text.includes("Daily runs")) fail(`home ${home.status}`);

const sitemap = await get("/sitemap.xml");
const topic = sitemap.text.match(/\/days\/(\d{4}-\d{2}-\d{2})\/([a-z0-9-]+)/);
if (sitemap.status !== 200 || !topic) fail("sitemap has no topic");

const page = await get(`/days/${topic[1]}/${topic[2]}`);
if (page.status !== 200 || !page.text.includes("Chart")) fail(`topic ${topic[1]}/${topic[2]} ${page.status}`);

const early = await get("/?day=2026-11-23");
if (early.status !== 200 || !early.text.includes("23 November 2026")) fail("23 November missing");

console.log(`smoke ok ${topic[1]}/${topic[2]}`);
