/**
 * Read assistant files from the public `data` branch. No deploy, no database.
 * Set GPI_DATA_TOKEN only if the repo is private. GPI_DATA_BRANCH defaults to data.
 */

const REPO = "meldspaces/global-population-intelligence";

function headers() {
  const token = process.env.GPI_DATA_TOKEN;
  return {
    accept: "application/vnd.github+json",
    "user-agent": "gpi-daily",
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  };
}

export function dataBranch() {
  return process.env.GPI_DATA_BRANCH || "data";
}

export async function listDataFiles(kind, fetchImpl = fetch) {
  const url = `https://api.github.com/repos/${REPO}/contents/data/${kind}?ref=${encodeURIComponent(dataBranch())}`;
  const response = await fetchImpl(url, { headers: headers() });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`Data branch ${kind} returned ${response.status}`);
  const rows = await response.json();
  if (!Array.isArray(rows)) return [];
  return rows
    .filter((row) => row?.type === "file" && String(row.name).endsWith(".json") && row.download_url)
    .map((row) => ({ name: row.name, downloadUrl: row.download_url }));
}

export async function readDataFile(downloadUrl, fetchImpl = fetch) {
  const response = await fetchImpl(downloadUrl, { headers: headers() });
  if (!response.ok) throw new Error(`Data file returned ${response.status}`);
  return response.text();
}

export async function pullDataBranch(fetchImpl = fetch) {
  const interest = [];
  const briefs = [];
  const cycles = [];
  const news = [];
  for (const file of await listDataFiles("interest", fetchImpl)) {
    interest.push({ name: file.name, text: await readDataFile(file.downloadUrl, fetchImpl) });
  }
  for (const file of await listDataFiles("briefs", fetchImpl)) {
    briefs.push({ name: file.name, text: await readDataFile(file.downloadUrl, fetchImpl) });
  }
  for (const file of await listDataFiles("cycle", fetchImpl)) {
    cycles.push({ name: file.name, text: await readDataFile(file.downloadUrl, fetchImpl) });
  }
  for (const file of await listDataFiles("news", fetchImpl)) {
    news.push({ name: file.name, text: await readDataFile(file.downloadUrl, fetchImpl) });
  }
  return { interest, briefs, cycles, news, branch: dataBranch() };
}
