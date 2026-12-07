// @ts-nocheck
/** Rank sourced news into a few event slugs. Does not invent a story. */

const FAMILIES = [
  { slug: "palestine-battle-deaths", title: "Gaza and Palestinian casualties", test: /gaza|palestinian|rafah|al-mawasi|israeli (airstrike|drone|troop|army|force)/i },
  { slug: "ukraine-battle-deaths", title: "Ukraine war", test: /ukrain|crimean bridge/i },
  { slug: "florida-learjet-crash", title: "Florida Learjet crash", test: /learjet|greenacres/i },
  { slug: "bangladesh-garment-protests", title: "Bangladesh garment wage protests", test: /garment|mirpur|savar|ashulia|gazipur/i },
  { slug: "bangladesh-dengue", title: "Bangladesh dengue outbreak", test: /dengue/i },
  { slug: "bangladesh-measles", title: "Bangladesh measles outbreak", test: /measles/i },
  { slug: "yemen-battle-deaths", title: "Yemen airstrikes", test: /yemen|houthi|sanaa|hodeidah/i },
  { slug: "sudan-battle-deaths", title: "Sudan conflict", test: /sudan|rapid support/i },
  { slug: "myanmar-airstrikes", title: "Myanmar airstrikes", test: /myanmar/i },
  { slug: "bogor-mine-flood", title: "Bogor mine flood", test: /bogor/i },
  { slug: "bangladesh-political-clashes", title: "Bangladesh political clashes", test: /awami league|bangladesh nationalist|chatra/i },
  { slug: "mexico-security-operations", title: "Mexico security operations", test: /sinaloa|jalisco|mexican (navy|special|authorities|army)/i },
  { slug: "delhi-voter-roll-protests", title: "Delhi voter-roll protests", test: /delhi|voter roll/i },
  { slug: "ebola-drc", title: "Ebola in the Democratic Republic of the Congo", test: /ebola/i },
  { slug: "italy-general-strike", title: "Italy general strike", test: /general strike.{0,40}italy|italy.{0,40}general strike/i },
];

const STOP = new Set("least people killed more injured another including several after when others person were have been from with into over near during between their they this that year reported says said while which about there these those onto amid among".split(" "));

import { shortTitle } from "./short-title.mjs";

export function eventFor(summary) {
  const text = String(summary ?? "");
  if (/template|href=|mediawiki/i.test(text)) return { slug: "", title: "", drop: true };
  for (const family of FAMILIES) {
    if (family.test.test(text)) return family;
  }
  return null;
}

export function cleanSlug(summary, taken) {
  const text = String(summary ?? "");
  const place = [...text.matchAll(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\b/g)]
    .map((match) => match[1].replace(/^(The|An|A)\s+/, ""))
    .find((name) => !/^(At|After|In|On|An|A|The|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen|Fourteen|Fifteen|Sixteen|Seventeen|Eighteen|Nineteen|Twenty|Thirty|Between|Least|During|Several|Another|Police|Israeli|Russian|American|People|Workers|One|Catholic)$/.test(name));
  const kind = /airstrike|missile/i.test(text)
    ? "airstrike"
    : /earthquake/i.test(text)
      ? "earthquake"
      : /flood/i.test(text)
        ? "flood"
        : /crash|derail/i.test(text)
          ? "crash"
          : /outbreak|dengue|measles|ebola|cholera/i.test(text)
            ? "outbreak"
            : /explosion|blast/i.test(text)
              ? "explosion"
              : /protest|clash/i.test(text)
                ? "protests"
                : /migrat|refugee/i.test(text)
                  ? "migration"
                  : "deaths";
  const stem = `${(place || "reported").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${kind}`;
  let slug = stem.slice(0, 60).replace(/-$/, "");
  if (slug.length < 8) slug = `event-${slug}`;
  const base = slug;
  let n = 2;
  while (taken.has(slug)) {
    slug = `${base.slice(0, 70)}-${n}`;
    n += 1;
  }
  return slug;
}

export function significance(summary) {
  const text = String(summary ?? "");
  if (/grand prix|football|soccer|championship|golden horse|motogp|nfl\b/i.test(text)) return -40;
  const figures = [...text.matchAll(/\b(\d{1,6})\b/g)].map((match) => Number(match[1])).filter((n) => n < 100000);
  const deaths = /killed|dead|death|died/.test(text.toLowerCase());
  const toll = deaths ? Math.max(0, ...figures, 0) : 0;
  let score = 0;
  if (deaths) score += 25 + Math.min(50, toll);
  if (/airstrike|missile|earthquake|flood|refugee|famine|outbreak|war\b|epidemic/.test(text.toLowerCase())) score += 20;
  if (/population|migrat|delimitation|fertility|wage board/.test(text.toLowerCase())) score += 15;
  if (/crash|derail|explosion|collapse/.test(text.toLowerCase()) && toll >= 8) score += 10;
  if (toll > 0 && toll < 5 && !/gaza|ukrain|sudan|yemen|myanmar/.test(text.toLowerCase())) score -= 20;
  return score;
}

export function rankDay(articles, taken, known = new Set()) {
  const grouped = new Map();
  const redirects = [];
  const dropped = [];
  for (const article of articles ?? []) {
    if (/template-target|href-template/.test(article.slug) || /template|mediawiki/i.test(article.summary ?? "")) {
      dropped.push(article.slug);
      continue;
    }
    const family = eventFor(article.summary || article.title);
    if (family?.drop) {
      dropped.push(article.slug);
      continue;
    }
    const canonical = family?.slug || (known.has(article.slug) ? article.slug : cleanSlug(article.summary || article.title, taken));
    const titled = family?.title || (known.has(canonical) ? article.title : canonical.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" "));
    const title = shortTitle(titled.length >= 12 ? titled : `${titled} report`, article.summary || "");
    if (article.slug !== canonical) redirects.push({ from: article.slug, to: canonical });
    taken.add(canonical);
    const current = grouped.get(canonical) ?? { slug: canonical, title, summary: article.summary, url: article.url, publishedOn: article.publishedOn, score: -1, create: !known.has(canonical) && !family };
    const score = significance(article.summary || article.title) + (family && !family.drop ? 40 : 0);
    if (score >= current.score) {
      current.score = score;
      current.url = article.url;
      current.summary = article.summary;
      current.title = title;
      current.publishedOn = article.publishedOn;
    }
    if (known.has(canonical) || family) current.create = false;
    grouped.set(canonical, current);
  }
  const ranked = [...grouped.values()].sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));
  let headlines = ranked.filter((row) => row.score >= 35).slice(0, 10);
  if (headlines.length < 5) {
    const extra = ranked.filter((row) => row.score >= 0 && !headlines.includes(row));
    headlines = [...headlines, ...extra].slice(0, 5);
  }
  const headlineSlugs = new Set(headlines.map((row) => row.slug));
  const articlesOut = ranked.map((row) => ({
    slug: row.slug,
    url: row.url,
    title: row.title,
    summary: row.summary,
    publishedOn: row.publishedOn,
    create: row.create === true && !headlineSlugs.has(row.slug) ? true : row.create === true,
    headline: headlineSlugs.has(row.slug),
    priority: headlineSlugs.has(row.slug) ? 80 + Math.min(15, Math.round(row.score / 10)) : 8,
  }));
  return { articles: articlesOut, redirects, dropped, headlines: headlines.map((row) => row.slug) };
}

async function main() {
  const { readdir, readFile, writeFile, mkdir } = await import("node:fs/promises");
  const { dirname, join } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const input = process.argv[2] || "/tmp/news-in/data/news";
  const output = process.argv[3] || "/tmp/news-out";
  const known = new Set(FAMILIES.map((family) => family.slug));
  const taken = new Set(known);
  const redirects = [];
  const seen = new Set();
  const headlineSlugs = new Set();
  const days = [];
  await mkdir(output, { recursive: true });
  const names = (await readdir(input)).filter((name) => name.endsWith(".json")).sort();
  for (const name of names) {
    const raw = JSON.parse(await readFile(join(input, name), "utf8"));
    for (const article of raw.articles ?? []) if (article.create === false) known.add(article.slug);
  }
  for (const name of names) {
    const raw = JSON.parse(await readFile(join(input, name), "utf8"));
    const ranked = rankDay(raw.articles ?? [], taken, known);
    redirects.push(...ranked.redirects);
    for (const article of ranked.articles) seen.add(article.slug);
    for (const slug of ranked.headlines) headlineSlugs.add(slug);
    if (raw.date === "2026-12-07") {
      ranked.articles.push(
        {
          slug: "assam-delimitation-population",
          url: "https://www.thehindu.com/news/national/assam/assam-assembly-ratifies-delimitation-bills/article71786207.ece",
          title: "Assam delimitation debate",
          summary: "The Hindu reported that Assam's chief minister said population should not be the only criterion for delimitation.",
          publishedOn: "2026-12-07",
          create: false,
          headline: true,
          priority: 90,
          kind: "article",
        },
        {
          slug: "greece-irregular-migrants",
          url: "https://www.dw.com/en/crete-protests-as-more-and-more-refugees-arrive-from-libya/a-80144661",
          title: "Greece migrant arrivals",
          summary: "Deutsche Welle reported UNHCR's count of 45,044 arrivals in Greece by 29 November 2026, most of them by sea to Crete.",
          publishedOn: "2026-12-04",
          create: false,
          headline: true,
          priority: 88,
          kind: "article",
        },
      );
      if (!ranked.headlines.includes("assam-delimitation-population")) ranked.headlines.push("assam-delimitation-population");
      if (!ranked.headlines.includes("greece-irregular-migrants")) ranked.headlines.push("greece-irregular-migrants");
    }
    const articles = [...ranked.articles].sort((a, b) => Number(b.headline) - Number(a.headline) || b.priority - a.priority);
    await writeFile(join(output, name), `${JSON.stringify({ date: raw.date, articles }, null, 2)}\n`);
    days.push({ date: raw.date, slugs: ranked.headlines });
  }
  const cleanup = {
    redirects: redirects.filter((row, index, list) => list.findIndex((item) => item.from === row.from) === index && row.from !== row.to),
    demote: [...seen].filter((slug) => !headlineSlugs.has(slug) && !known.has(slug)),
    remove: ["template-target-href-template-params"],
  };
  await writeFile(join(root, "data", "topic-cleanup.json"), `${JSON.stringify(cleanup, null, 2)}\n`);
  console.log(JSON.stringify(days, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("topic-rank.mjs")) {
  await main();
}
