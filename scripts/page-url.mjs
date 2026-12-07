// @ts-nocheck
import iso2 from "../src/lib/gpi/iso2.json" with { type: "json" };

export const DAILY_START = "2026-11-01";
export const YEAR_MIN = 1930;
export const YEAR_MAX = 2026;
const iso3 = new Set(Object.values(iso2));

export function normalizeTopic(raw) {
  if (!raw) return null;
  const topic = String(raw).trim().toLowerCase();
  return /^[a-z0-9_-]{1,80}$/.test(topic) ? topic : null;
}

export function normalizeCountry(raw) {
  if (!raw) return null;
  const code = String(raw).trim().toUpperCase();
  if (/^[A-Z]{3}$/.test(code) && iso3.has(code)) return code;
  if (/^[A-Z]{2}$/.test(code) && iso2[code] && iso3.has(iso2[code])) return iso2[code];
  return null;
}

export function normalizeDate(raw) {
  if (!raw) return null;
  const value = String(raw).trim();
  if (/^\d{4}$/.test(value)) {
    const year = Number(value);
    return year >= YEAR_MIN && year <= YEAR_MAX ? value : null;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const stamp = new Date(Date.UTC(year, month - 1, day));
  if (
    stamp.getUTCFullYear() !== year ||
    stamp.getUTCMonth() !== month - 1 ||
    stamp.getUTCDate() !== day
  ) {
    return null;
  }
  if (value >= DAILY_START) return value;
  if (year >= YEAR_MIN && year <= YEAR_MAX) return String(year);
  return null;
}

export function isDailyDate(date) {
  return Boolean(date && String(date).length === 10);
}

export function dateYear(date) {
  if (!date) return null;
  const year = Number(String(date).slice(0, 4));
  return year >= YEAR_MIN && year <= YEAR_MAX ? year : null;
}

function asText(value) {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

export function parsePageSearch(search) {
  const dateRaw = asText(search?.date) ?? asText(search?.day);
  const countryRaw = asText(search?.country);
  const topicRaw = asText(search?.topic);
  const date = normalizeDate(dateRaw);
  const country = normalizeCountry(countryRaw);
  const topic = normalizeTopic(topicRaw);
  return {
    ...(country ? { country } : {}),
    ...(date ? { date } : {}),
    ...(topic ? { topic } : {}),
  };
}

export function pageHref(search) {
  const params = new URLSearchParams();
  if (search?.country) params.set("country", search.country);
  if (search?.date) params.set("date", search.date);
  if (search?.topic) params.set("topic", search.topic);
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

export function timelineMarks(recordedDays, today) {
  const years = Array.from({ length: YEAR_MAX - YEAR_MIN + 1 }, (_, index) => String(YEAR_MIN + index));
  const daily = new Set();
  for (const day of recordedDays ?? []) {
    if (day >= DAILY_START) daily.add(day);
  }
  if (today >= DAILY_START) daily.add(today);
  return [...years, ...[...daily].sort()];
}

export function legacyPathToSearch(pathname) {
  const path = String(pathname).replace(/\/+$/, "") || "/";
  const day = path.match(/^\/days\/(\d{4}-\d{2}-\d{2})\/([a-z0-9-]+)(?:\/([A-Za-z]{2,3}))?$/);
  if (day) return parsePageSearch({ date: day[1], topic: day[2], country: day[3] });
  const embed = path.match(/^\/embed\/days\/(\d{4}-\d{2}-\d{2})\/([a-z0-9-]+)$/);
  if (embed) return parsePageSearch({ date: embed[1], topic: embed[2] });
  const country = path.match(/^\/countries\/([A-Za-z]{2,3})(?:\/([a-z0-9_]+))?$/);
  if (country) return parsePageSearch({ country: country[1], topic: country[2] });
  const report = path.match(/^\/reports\/([a-z0-9-]+)$/);
  if (report) return parsePageSearch({ topic: report[1] });
  return null;
}
