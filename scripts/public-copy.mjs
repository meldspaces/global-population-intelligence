// @ts-nocheck
/** User-facing sentences. Internal notes stay in run reports and context notes. */

const INTERNAL =
  /not imported|not written|were not (added|merged|averaged|combined|imported)|was not (added|imported|written)|headline count|suggested next|pipeline|validation failure|mechanical pass|snapshot|context only|nothing was invented|do not invent|\bETL\b|country-year cell|not a rate|not a country-year|linked to a table|tables on file|tables already on file|thin evidence|topics stored that day|daily check|empty cells were left empty|allsides|no country has been stored|no post was stored|no data source cleared|news cycle/i;

const BOILERPLATE =
  /read this exciting story|curated weekday guide|major news,?\s*analysis|from the .{0,40}issue|subscribe now|sign up for|download the app/i;

const VOICE =
  /\b(we believe|clearly (evil|heroic)|tragic failure|disaster of their own making|the right side|the wrong side)\b/i;

export function isInternalCopy(text) {
  const value = String(text ?? "").trim();
  if (!value) return true;
  return INTERNAL.test(value) || VOICE.test(value);
}

export function publicSentence(text) {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!value) return null;
  const kept = value
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part && !isInternalCopy(part))
    .join(" ");
  if (!kept) return null;
  return kept.length > 320 ? `${kept.slice(0, 317).trim()}…` : kept;
}

export function topicBrief({ title, source, day }) {
  const lead = publicSentence(title);
  if (!lead) return null;
  const cited = source ? publicSentence(source) : null;
  if (cited) return `${lead} Source: ${cited}.`;
  return day ? `${lead} Recorded ${day}.` : lead;
}

export function cleanSummary(text) {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!value) return null;
  const kept = value
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part && !BOILERPLATE.test(part) && !isInternalCopy(part));
  return publicSentence(kept.join(" "));
}

export function humanDate(day) {
  const text = String(day ?? "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return text;
  const stamp = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return stamp.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function humanizeCopy(text) {
  return String(text ?? "").replace(/\b(\d{4}-\d{2}-\d{2})\b/g, (iso) => humanDate(iso));
}

export function dayBrief(day, titles) {
  const lines = [];
  for (const title of titles ?? []) {
    const line = publicSentence(title);
    if (line && !lines.includes(line)) lines.push(line);
    if (lines.length === 3) break;
  }
  if (!lines.length || !day) return null;
  return `${humanDate(day)}. ${lines.join(" ")}`;
}

/** Same 0–100 scale as topic rank: half the interest score, half the share of topic count. */
export function heatScore(interest, count, maxCount) {
  const interestPart = Math.max(0, Math.min(100, Number(interest) || 0));
  const countPart = maxCount > 0 ? Math.min(100, ((Number(count) || 0) / maxCount) * 100) : 0;
  return Math.round(interestPart * 0.5 + countPart * 0.5);
}

export function heatRows(entries) {
  const grouped = new Map();
  for (const entry of entries ?? []) {
    if (!entry?.iso3) continue;
    const row = grouped.get(entry.iso3) ?? { score: 0, count: 0, n: 0 };
    row.score += Number(entry.score) || 0;
    row.count += Number(entry.count) || 1;
    row.n += 1;
    grouped.set(entry.iso3, row);
  }
  const maxCount = Math.max(1, ...[...grouped.values()].map((row) => row.count));
  return [...grouped.entries()].map(([iso3, row]) => ({
    iso3,
    count: row.count,
    heat: heatScore(row.n ? row.score / row.n : 0, row.count, maxCount),
  }));
}

export function heatColor(score) {
  const t = Math.min(1, Math.max(0, Number(score) / 100));
  const mix = (from, to) => Math.round(from + (to - from) * t);
  return `rgb(${mix(243, 140)}, ${mix(230, 42)}, ${mix(220, 18)})`;
}

export function sourceHost(url) {
  try {
    return new URL(String(url)).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
