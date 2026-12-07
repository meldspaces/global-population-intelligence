/** Public-interest signals supplied by the daily assistant. No X API key. */

const URL_OK = /^https:\/\/.+/;

export function parseInterestFile(raw, fileDay) {
  const data = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Interest file must be an object");
  }
  const date = typeof data.date === "string" ? data.date : fileDay;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) throw new Error("Interest file needs date YYYY-MM-DD");
  if (!Array.isArray(data.signals)) throw new Error("Interest file needs a signals array");
  const signals = data.signals.map((row, index) => {
    if (!row || typeof row !== "object") throw new Error(`Signal ${index} is not an object`);
    const slug = typeof row.slug === "string" ? row.slug.trim().toLowerCase() : "";
    const name = typeof row.name === "string" ? row.name.trim() : "";
    if (!slug && !name) throw new Error(`Signal ${index} needs slug or name`);
    const posts = numberOrNull(row.posts);
    const engagements = numberOrNull(row.engagements);
    const score = numberOrNull(row.score) ?? derivedScore(posts, engagements);
    const terms = stringList(row.terms);
    const sampleUrls = stringList(row.sampleUrls ?? row.sample_urls).filter((url) => URL_OK.test(url));
    return { slug, name, posts, engagements, score, terms, sampleUrls };
  });
  return { date, signals };
}

function numberOrNull(value) {
  if (value == null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function stringList(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item).trim()).filter(Boolean).slice(0, 12);
}

function derivedScore(posts, engagements) {
  const postPart = Math.log10((posts ?? 0) + 1) * 12;
  const engagePart = Math.log10((engagements ?? 0) + 1) * 10;
  return Math.round(Math.min(100, Math.max(postPart + engagePart, 1)));
}
