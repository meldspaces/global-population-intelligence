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

export const SORTS = ["interest", "recency", "coverage"];
export const CHARTS = ["trend", "overlay", "scatter", "bars", "area"];
export const MAPS = ["preview", "states"];
const SERIES_ALIAS = {
  homicide: "homicide_rate_per_100k",
  calories: "calorie_supply",
  conflict: "conflict_deaths",
  gdp: "gdp_per_capita",
  alcohol: "alcohol_per_capita",
  temperature: "temperature_anomaly",
  earthquake: "earthquake_deaths",
  disaster: "disaster_deaths",
  food: "food_insecurity",
  refugees: "refugee_asylum",
  "refugees-origin": "refugee_origin",
  population: "population",
  "life-expectancy": "life_expectancy",
  cannabis: "cannabis_prevalence",
  opioids: "opioid_prevalence",
  cocaine: "cocaine_prevalence",
  amphetamines: "amphetamine_prevalence",
  urban: "urban_population_share",
  fertility: "fertility_rate",
  dependency: "old_age_dependency",
  "median-age": "median_age",
  migration: "net_migration",
  "migrant-stock": "migrant_stock_share",
  maddison: "maddison_gdp_per_capita",
  "high-tech": "high_tech_export_share",
  idps: "conflict_idps",
};
const SERIES_SHORT = Object.fromEntries(Object.entries(SERIES_ALIAS).map(([short, code]) => [code, short]));
const SERIES_CODES = new Set(Object.values(SERIES_ALIAS));

export function canonicalSeries(raw) {
  const text = normalizeTopic(asText(raw));
  if (!text) return null;
  if (SERIES_ALIAS[text]) return SERIES_ALIAS[text];
  if (SERIES_CODES.has(text)) return text;
  return null;
}

export function publicSeries(code) {
  return SERIES_SHORT[code] || code;
}
export const COUNTRY_LIMIT = 5;
export const SERIES_LIMIT = 5;

/**
 * @param {unknown} raw
 * @param {string | null | undefined} [primary]
 */
export function compareList(raw, primary = null) {
  const text = asText(raw);
  if (!text) return [];
  const codes = [];
  const lead = canonicalSeries(primary);
  for (const part of String(text).split(",")) {
    const code = canonicalSeries(part);
    if (!code || code === lead || codes.includes(code)) continue;
    codes.push(code);
    if (codes.length === SERIES_LIMIT - 1) break;
  }
  return codes;
}

export function countryList(raw) {
  const text = asText(raw);
  if (!text) return [];
  const codes = [];
  for (const part of text.split(",")) {
    const code = normalizeCountry(part);
    if (code && !codes.includes(code)) codes.push(code);
    if (codes.length === COUNTRY_LIMIT) break;
  }
  return codes;
}

/** Add or remove one country. The list stays unique and never grows past the limit. */
export function toggleCountryList(current, iso, limit = COUNTRY_LIMIT) {
  const next = [];
  for (const code of current ?? []) {
    if (code && !next.includes(code)) next.push(code);
  }
  const index = next.indexOf(iso);
  if (index >= 0) next.splice(index, 1);
  else if (next.length < limit) next.push(iso);
  return next;
}

export function normalizeRegion(raw) {
  const text = asText(raw)?.toUpperCase();
  if (!text) return null;
  if (text === "US") return "US";
  return /^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(text) ? text : null;
}

export function parsePageSearch(search) {
  const date = normalizeDate(asText(search?.date) ?? asText(search?.day));
  let countries = countryList(search?.country);
  const topic = normalizeTopic(asText(search?.topic));
  let region = normalizeRegion(search?.region);
  const map = MAPS.includes(search?.map) ? search.map : null;
  if (!region && map === "states") region = "US";
  if (region?.startsWith("US") && !countries.includes("USA")) {
    countries = ["USA", ...countries].slice(0, COUNTRY_LIMIT);
  }
  const sort = SORTS.includes(search?.sort) ? search.sort : null;
  const chart = CHARTS.includes(search?.chart) ? search.chart : null;
  const q = asText(search?.q)?.trim().slice(0, 80) || null;
  const series = canonicalSeries(search?.series);
  const compares = compareList(search?.compare, series);
  const scale = search?.scale === "index" || search?.scale === "change" ? search.scale : null;
  const log = search?.log === "1" || search?.log === "true" || search?.log === true ? "1" : null;
  return {
    ...(countries.length ? { country: countries.join(",") } : {}),
    ...(date ? { date } : {}),
    ...(topic ? { topic } : {}),
    ...(region ? { region } : {}),
    ...(sort ? { sort } : {}),
    ...(chart ? { chart } : {}),
    ...(series ? { series } : {}),
    ...(compares.length ? { compare: compares.join(",") } : {}),
    ...(scale ? { scale } : {}),
    ...(log ? { log } : {}),
    ...(q ? { q } : {}),
  };
}

export function pageHref(search) {
  const params = new URLSearchParams();
  const countries = countryList(search?.country);
  if (countries.length) params.set("country", countries.join(","));
  if (search?.region) params.set("region", search.region);
  if (search?.date) params.set("date", search.date);
  if (search?.topic) params.set("topic", search.topic);
  if (search?.sort) params.set("sort", search.sort);
  if (search?.chart) params.set("chart", search.chart);
  if (search?.q) params.set("q", search.q);
  if (search?.series) params.set("series", publicSeries(search.series));
  const compares = compareList(search?.compare, search?.series);
  if (compares.length) params.set("compare", compares.map((code) => publicSeries(code)).join(","));
  if (search?.scale === "index" || search?.scale === "change") params.set("scale", search.scale);
  if (search?.log === "1") params.set("log", "1");
  if (search?.map) params.set("map", search.map);
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

export function topicSpanMarks(days, historyStart) {
  const covered = [...new Set((days ?? []).filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)))].sort();
  const start = Number(historyStart);
  const years = [];
  if (Number.isInteger(start) && start >= YEAR_MIN && start <= YEAR_MAX) {
    const end = covered.length ? Number(covered[covered.length - 1].slice(0, 4)) : start;
    for (let year = start; year <= Math.min(YEAR_MAX, end); year += 1) years.push(String(year));
  }
  return [...years, ...covered];
}

function markTime(mark) {
  if (/^\d{4}$/.test(mark)) return Date.parse(`${mark}-01-01T00:00:00Z`);
  return Date.parse(`${mark}T00:00:00Z`);
}

export function snapDate(date, marks) {
  if (!marks?.length) return date;
  if (marks.includes(date)) return date;
  const target = markTime(date);
  if (!Number.isFinite(target)) return marks[0];
  let best = marks[0];
  let bestDist = Infinity;
  for (const mark of marks) {
    const dist = Math.abs(markTime(mark) - target);
    if (dist < bestDist) {
      best = mark;
      bestDist = dist;
    }
  }
  return best;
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
