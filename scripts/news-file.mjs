// @ts-nocheck
/** Published news attached to a day. Titles and URLs come from the source, not from a guess. */

const URL_OK = /^https:\/\/.+/;

export function parseNewsFile(raw, fileDay) {
  const data = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("News file must be an object");
  const date = typeof data.date === "string" ? data.date : fileDay;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) throw new Error("News file needs date YYYY-MM-DD");
  if (!Array.isArray(data.articles)) throw new Error("News file needs an articles array");
  const articles = data.articles.slice(0, 12).map((row, index) => parseArticle(row, index, date));
  return { date, articles };
}

function parseArticle(row, index, date) {
  if (!row || typeof row !== "object") throw new Error(`Article ${index} is not an object`);
  const slug = String(row.slug ?? "").trim().toLowerCase();
  const url = String(row.url ?? "").trim();
  const title = String(row.title ?? "").trim().slice(0, 180);
  if (!/^[a-z0-9-]{3,80}$/.test(slug)) throw new Error(`Article ${index} needs a slug`);
  if (!URL_OK.test(url)) throw new Error(`Article ${index} needs an https url`);
  const words = title.split(/\s+/).filter(Boolean);
  if (words.length < 2 || title.length < 8) throw new Error(`Article ${index} needs a title`);
  const summary = String(row.summary ?? title).trim().slice(0, 320);
  const publishedOn = /^\d{4}-\d{2}-\d{2}$/.test(row.publishedOn ?? "") ? row.publishedOn : date;
  return {
    slug,
    url,
    title,
    summary,
    publishedOn,
    kind: row.kind === "data" ? "data" : "article",
    create: row.create === true,
    headline: row.headline !== false,
    priority: Number.isFinite(Number(row.priority)) ? Number(row.priority) : row.headline === false ? 8 : 70,
  };
}

const KEEP = /death|killed|kill|population|migrat|refugee|flood|earthquake|conflict|war|airstrike|attack|strike|fertility|birth|famine|hunger|disaster|drought|heat|epidemic|displac|census|demograph|casualt|bomb|clash|unrest|outbreak|siege/i;
const SKIP = /grand prix|marathon|championship|football|soccer|motogp|nfl|crypto|bitcoin/i;

export function citationFromWikiLine(line) {
  const match = String(line).match(/\[(https:\/\/[^\]\s]+)\s+\(([^)]+)\)\]/);
  if (!match) return null;
  const url = match[1];
  if (/wikipedia\.org|wikimedia\.org|youtube\.com|x\.com|twitter\.com/i.test(url)) return null;
  let sentence = String(line).slice(0, match.index);
  sentence = sentence.replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, "$1").replace(/\[\[([^\]]+)\]\]/g, "$1");
  sentence = sentence.replace(/'{2,}/g, "").replace(/^\*+\s*/, "").replace(/\s+/g, " ").trim();
  if (sentence.length < 20 || SKIP.test(sentence) || !KEEP.test(sentence)) return null;
  if (/template|mediawiki|href=/i.test(sentence)) return null;
  return { url, source: match[2].replace(/\s+/g, " ").trim(), summary: sentence.slice(0, 320) };
}

export function slugFromSummary(summary, taken) {
  const words = summary
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3 && !["with", "from", "that", "this", "after", "before", "their", "have", "been"].includes(word))
    .slice(0, 5);
  let slug = words.join("-").slice(0, 60).replace(/-$/, "");
  if (slug.length < 8) slug = `news-${slug || "item"}`;
  const base = slug;
  let n = 2;
  while (taken.has(slug)) {
    slug = `${base}-${n}`.slice(0, 80);
    n += 1;
  }
  return slug;
}
