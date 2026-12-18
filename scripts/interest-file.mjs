/** Public-interest signals supplied by the daily assistant. No X API key. */

const URL_OK = /^https:\/\/.+/;
const X_POST = /^https:\/\/(?:www\.)?(?:x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+/i;
const EXAMPLE_POST = /^https:\/\/(?:x|twitter)\.com\/example(?:\/|$)/i;

export function parseInterestFile(raw, fileDay) {
  const data = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Interest file must be an object");
  }
  const date = typeof data.date === "string" ? data.date : fileDay;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) throw new Error("Interest file needs date YYYY-MM-DD");
  if (!Array.isArray(data.signals) && !Array.isArray(data.posts)) {
    throw new Error("Interest file needs a signals or posts array");
  }
  const signals = (Array.isArray(data.signals) ? data.signals : []).map((row, index) => {
    if (!row || typeof row !== "object") throw new Error(`Signal ${index} is not an object`);
    const slug = typeof row.slug === "string" ? row.slug.trim().toLowerCase() : "";
    const name = typeof row.name === "string" ? row.name.trim() : "";
    if (!slug && !name) throw new Error(`Signal ${index} needs slug or name`);
    const posts = numberOrNull(row.posts);
    const engagements = numberOrNull(row.engagements);
    const score = numberOrNull(row.score) ?? derivedScore(posts, engagements);
    const terms = stringList(row.terms);
    const sampleUrls = stringList(row.sampleUrls ?? row.sample_urls).filter((url) => URL_OK.test(url));
    sampleUrls.forEach((url, urlIndex) => rejectNonX(url, `sample ${index}.${urlIndex}`));
    return { slug, name, posts, engagements, score, terms, sampleUrls };
  });
  const posts = (Array.isArray(data.posts) ? data.posts : []).map((row, index) => parsePost(row, index));
  return { date, signals, posts };
}

function parsePost(row, index) {
  if (!row || typeof row !== "object") throw new Error(`Post ${index} is not an object`);
  const slug = typeof row.slug === "string" ? row.slug.trim().toLowerCase() : "";
  const name = typeof row.name === "string" ? row.name.trim() : "";
  const url = String(row.url ?? "").trim();
  if (!URL_OK.test(url)) throw new Error(`Post ${index} needs an https url`);
  rejectNonX(url, index);
  if (!slug && !name) throw new Error(`Post ${index} needs slug or name`);
  const fromUrl = url.match(/status\/(\d+)/)?.[1] ?? null;
  const postId = String(row.postId ?? row.post_id ?? fromUrl ?? "").trim() || null;
  const handle = String(row.handle ?? row.account ?? "").replace(/^@/, "").trim();
  const engagements = numberOrNull(row.engagements);
  const rawTime = String(row.postedAt ?? row.posted_at ?? "");
  const postedAt = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(rawTime) ? rawTime : null;
  const title = String(row.title ?? (handle ? `Post by @${handle}` : "Post")).trim().slice(0, 180);
  return { slug, name, url, postId, handle, engagements, postedAt, title };
}

function rejectNonX(url, index) {
  if (EXAMPLE_POST.test(String(url))) throw new Error(`Interest file rejects example X url at ${index}`);
  if (!X_POST.test(String(url))) throw new Error(`Interest file rejects a non-X url at ${index}`);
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
