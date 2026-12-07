#!/usr/bin/env node
/**
 * Build data/news JSON from pages that already cite a publisher.
 * December articles attach to an existing slug. November days without a topic
 * take up to eight relevant current-events citations and mark them as new slugs.
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { citationFromWikiLine, slugFromSummary } from "./news-file.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "data", "news");

function monthName(month) {
  return ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][month - 1];
}

function wikiTitle(day) {
  const [year, month, date] = day.split("-").map(Number);
  return `${year}_${monthName(month)}_${date}`;
}

async function wikiCitations(day) {
  const url = `https://en.wikipedia.org/wiki/Portal:Current_events/${wikiTitle(day)}`;
  const response = await fetch(url, { headers: { "user-agent": "gpi-news" }, signal: AbortSignal.timeout(20000) });
  if (!response.ok) return [];
  const html = await response.text();
  const block = html.match(/All news items below this line -->([\s\S]{0,120000})/)?.[1] ?? "";
  const text = block
    .replace(/\\n/g, "\n")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
  const found = [];
  for (const line of text.split("\n")) {
    const cite = citationFromWikiLine(line);
    if (cite) found.push(cite);
  }
  return found;
}

function tokens(slug) {
  return slug.split("-").filter((word) => word.length > 3);
}

async function storedArticles() {
  const byDay = new Map();
  for (const name of await readdir(join(root, "migrations"))) {
    if (!name.endsWith(".sql")) continue;
    const text = await readFile(join(root, "migrations", name), "utf8");
    const slugs = /'(20\d{2}-\d{2}-\d{2})'\s*,\s*'([a-z0-9-]{3,80})'/g;
    for (const match of text.matchAll(slugs)) {
      const [, day, slug] = match;
      if (!day.startsWith("2026-11") && !day.startsWith("2026-12")) continue;
      const list = byDay.get(day) ?? [];
      if (!list.some((row) => row.slug === slug)) list.push({ slug, url: "", create: false });
      byDay.set(day, list);
    }
    const urls = /'(20\d{2}-\d{2}-\d{2})'\s*,\s*'([a-z0-9-]{3,80})'[\s\S]{0,500}?'(https:\/\/[^']+)'/g;
    for (const match of text.matchAll(urls)) {
      const [, day, slug, url] = match;
      if (/x\.com|twitter\.com|youtube\.com|wikipedia\.org|ourworldindata\.org/i.test(url)) continue;
      const row = (byDay.get(day) ?? []).find((item) => item.slug === slug);
      if (row && !row.url) row.url = url;
    }
  }
  return byDay;
}

function titleFromSlug(slug) {
  const text = slug.replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const stored = await storedArticles();
const taken = new Set();
for (const rows of stored.values()) for (const row of rows) taken.add(row.slug);

await mkdir(outDir, { recursive: true });
const index = [];

for (let day = 1; day <= 30; day += 1) {
  const date = `2026-11-${String(day).padStart(2, "0")}`;
  const cites = await wikiCitations(date);
  const articles = [];
  for (const row of stored.get(date) ?? []) {
    if (!row.url || articles.length >= 10) continue;
    articles.push({ slug: row.slug, url: row.url, title: titleFromSlug(row.slug), summary: titleFromSlug(row.slug), publishedOn: date, create: false });
  }
  for (const cite of cites) {
    if (articles.length >= 8 && !(stored.get(date)?.length)) break;
    if (articles.length >= 10) break;
    const hit = (stored.get(date) ?? []).find((row) => tokens(row.slug).some((word) => cite.summary.toLowerCase().includes(word)));
    const slug = hit?.slug ?? slugFromSummary(cite.summary, taken);
    if (articles.some((row) => row.url === cite.url || row.slug === slug)) continue;
    taken.add(slug);
    articles.push({
      slug,
      url: cite.url,
      title: cite.summary.slice(0, 180),
      summary: cite.summary,
      publishedOn: date,
      create: !hit,
    });
  }
  if (!articles.length) {
    index.push({ date, slugs: [], note: "no relevant published citation on the current-events page" });
    await new Promise((resolve) => setTimeout(resolve, 400));
    continue;
  }
  await writeFile(join(outDir, `${date}.json`), `${JSON.stringify({ date, articles }, null, 2)}\n`);
  index.push({ date, slugs: articles.map((row) => row.slug) });
  await new Promise((resolve) => setTimeout(resolve, 400));
}

for (let day = 1; day <= 7; day += 1) {
  const date = `2026-12-${String(day).padStart(2, "0")}`;
  const known = stored.get(date) ?? [];
  const cites = await wikiCitations(date);
  const articles = [];
  for (const row of known) {
    const cite = cites.find((item) => tokens(row.slug).some((word) => item.summary.toLowerCase().includes(word)));
    const url = cite?.url || row.url;
    if (!url) continue;
    articles.push({
      slug: row.slug,
      url,
      title: (cite?.summary ?? titleFromSlug(row.slug)).slice(0, 180),
      summary: cite?.summary ?? titleFromSlug(row.slug),
      publishedOn: date,
      create: false,
    });
  }
  if (articles.length) {
    await writeFile(join(outDir, `${date}.json`), `${JSON.stringify({ date, articles: articles.slice(0, 10) }, null, 2)}\n`);
    index.push({ date, slugs: articles.map((row) => row.slug) });
  }
  await new Promise((resolve) => setTimeout(resolve, 400));
}

console.log(JSON.stringify(index, null, 2));
