import { mergeAddedSeries } from "../../../scripts/merge-series.mjs";

async function readSeries(kind: "warehouse" | "drugs" | "urban" | "demographics" | "migrant" | "idp" | "additions"): Promise<unknown> {
  const nodeServer = typeof window === "undefined";
  const loaded = import.meta.env?.SSR || nodeServer ? await serverSeries(kind) : await clientSeries(kind);
  await new Promise((resolve) => setTimeout(resolve, 0));
  return (loaded as { default: unknown }).default;
}

function serverSeries(kind: "warehouse" | "drugs" | "urban" | "demographics" | "migrant" | "idp" | "additions") {
  if (kind === "warehouse") return import("./warehouse.json", { with: { type: "json" } });
  if (kind === "drugs") return import("./drugs.json", { with: { type: "json" } });
  if (kind === "urban") return import("./urban.json", { with: { type: "json" } });
  if (kind === "demographics") return import("./demographics.json", { with: { type: "json" } });
  if (kind === "migrant") return import("./migrant-stock.json", { with: { type: "json" } });
  if (kind === "idp") return import("./idp.json", { with: { type: "json" } });
  return import("./published-additions.json", { with: { type: "json" } });
}

function parseOffThread(url: string) {
  const source = [
    "self.onmessage=async(e)=>{",
    "const data=JSON.parse(await(await fetch(e.data)).text());",
    "const keys=Object.keys(data.series||{});",
    "if (!keys.length){self.postMessage({part:0,data});return;}",
    "const mid=Math.ceil(keys.length/2);",
    "const first={};const second={};",
    "keys.forEach((key,index)=>{(index<mid?first:second)[key]=data.series[key];});",
    "self.postMessage({part:1,data:{...data,series:first}});",
    "setTimeout(()=>self.postMessage({part:2,series:second}),0);",
    "};",
  ].join("");
  const worker = new Worker(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
  return new Promise((resolve, reject) => {
    const parts: { head?: { series?: Record<string, unknown> }; series?: Record<string, unknown> } = {};
    worker.onmessage = (event) => {
      const message = event.data as { part: number; data?: { series?: Record<string, unknown> }; series?: Record<string, unknown> };
      if (message.part === 0) {
        worker.terminate();
        resolve({ default: message.data });
        return;
      }
      if (message.part === 1) parts.head = message.data;
      if (message.part === 2) parts.series = message.series;
      if (parts.head && parts.series) {
        parts.head.series = { ...parts.head.series, ...parts.series };
        worker.terminate();
        resolve({ default: parts.head });
      }
    };
    worker.onerror = () => {
      worker.terminate();
      reject(new Error("The series file did not load."));
    };
    worker.postMessage(url);
  });
}

async function seriesUrl(kind: "warehouse" | "demographics") {
  const relative = kind === "warehouse"
    ? (await import("./warehouse.json?url")).default
    : (await import("./demographics.json?url")).default;
  return new URL(relative, window.location.href).href;
}

async function clientSeries(kind: "warehouse" | "drugs" | "urban" | "demographics" | "migrant" | "idp" | "additions") {
  if (kind === "warehouse") return parseOffThread(await seriesUrl("warehouse"));
  if (kind === "demographics") return parseOffThread(await seriesUrl("demographics"));
  if (kind === "drugs") return import("./drugs.json");
  if (kind === "urban") return import("./urban.json");
  if (kind === "migrant") return import("./migrant-stock.json");
  if (kind === "idp") return import("./idp.json");
  return import("./published-additions.json");
}

export type Scale = "sequential" | "diverging";
export type Transform = "linear" | "sqrt";
export type ChartMode = "trend" | "overlay" | "scatter" | "bars" | "area";

export type Indicator = {
  code: string;
  short: string;
  name: string;
  unit: string;
  category: string;
  scale: Scale;
  transform: Transform;
  decimals: number;
  source: string;
  sourceUrl: string;
  citation: string;
};

export type Country = { iso3: string; name: string; mapped: boolean };
export type Point = [number, number, ...number[]];

type Warehouse = {
  compiledAt: string;
  scope: string;
  indicators: Indicator[];
  countries: Country[];
  series: Record<string, Record<string, Point[]>>;
};

const warehouse = (await readSeries("warehouse")) as unknown as Warehouse;
const drugs = (await readSeries("drugs")) as unknown as Pick<Warehouse, "indicators" | "series">;
const urban = (await readSeries("urban")) as unknown as Pick<Warehouse, "indicators" | "series">;
const demographics = (await readSeries("demographics")) as unknown as Pick<Warehouse, "indicators" | "series">;
const migrantStock = (await readSeries("migrant")) as unknown as Pick<Warehouse, "indicators" | "series">;
const idp = (await readSeries("idp")) as unknown as Pick<Warehouse, "indicators" | "series">;
const additions = (await readSeries("additions")) as unknown as Pick<Warehouse, "indicators" | "series">;
const seriesByCode: Record<string, Record<string, Point[]>> = mergeAddedSeries(
  {
    ...warehouse.series,
    ...drugs.series,
    ...urban.series,
    ...demographics.series,
    ...migrantStock.series,
    ...idp.series,
  },
  additions.series,
);

/** UCDP's current-year file is a partial, preliminary count. */
const PRELIMINARY: Record<string, number[]> = {
  conflict_deaths: [2026],
};

export const COMPILED_AT = warehouse.compiledAt;
export const SCOPE = warehouse.scope;
export const INDICATORS: Indicator[] = [
  ...warehouse.indicators,
  ...drugs.indicators,
  ...urban.indicators,
  ...demographics.indicators,
  ...migrantStock.indicators,
  ...idp.indicators,
  ...additions.indicators,
];
export const COUNTRIES: Country[] = warehouse.countries;

const countryByIso = new Map(COUNTRIES.map((country) => [country.iso3, country]));

type SeriesIndex = {
  byIso: Map<string, Map<number, number>>;
  ordered: Map<string, Point[]>;
  yearCounts: Map<number, number>;
  projectionYears: Set<number>;
  points: number;
  countries: number;
  minYear: number;
  maxYear: number;
};

function indexSeries(raw: Record<string, Point[]> | undefined): SeriesIndex {
  const byIso = new Map<string, Map<number, number>>();
  const ordered = new Map<string, Point[]>();
  const yearCounts = new Map<number, number>();
  const projectionYears = new Set<number>();
  let points = 0;
  let minYear = Infinity;
  let maxYear = -Infinity;
  for (const [iso, pts] of Object.entries(raw ?? {})) {
    const map = new Map<number, number>();
    for (const [year, value, flag] of pts) {
      map.set(year, value);
      yearCounts.set(year, (yearCounts.get(year) ?? 0) + 1);
      if (flag === 1) projectionYears.add(year);
      points += 1;
      if (year < minYear) minYear = year;
      if (year > maxYear) maxYear = year;
    }
    byIso.set(iso, map);
    ordered.set(iso, pts);
  }
  return {
    byIso,
    ordered,
    yearCounts,
    projectionYears,
    points,
    countries: byIso.size,
    minYear: Number.isFinite(minYear) ? minYear : 0,
    maxYear: Number.isFinite(maxYear) ? maxYear : 0,
  };
}

const indexes: Record<string, SeriesIndex> = {};
for (const [index, indicator] of INDICATORS.entries()) {
  indexes[indicator.code] = indexSeries(seriesByCode[indicator.code]);
  if (index % 3 === 2) await new Promise((resolve) => setTimeout(resolve, 0));
}

/** Latest year with published rows at or before the requested year. */
export function latestCoveredYear(code: string, year: number): number {
  const index = indexes[code];
  if (!index) return year;
  let best = 0;
  for (const [covered, count] of index.yearCounts) {
    if (covered <= year && count > 0 && covered > best) best = covered;
  }
  return best || year;
}

export type Coverage = {
  code: string;
  countries: number;
  points: number;
  minYear: number;
  maxYear: number;
};

export function indicatorByCode(code: string): Indicator {
  const found = INDICATORS.find((indicator) => indicator.code === code);
  if (!found) throw new Error(`Unknown indicator ${code}`);
  return found;
}

export function countryByCode(iso3: string): Country | undefined {
  return countryByIso.get(iso3);
}

export function isPreliminary(code: string, year: number): boolean {
  return (PRELIMINARY[code] ?? []).includes(year);
}

/** UN WPP years stored from the projection column, not from a measured total. */
export function isProjection(code: string, year: number): boolean {
  return indexes[code]?.projectionYears.has(year) ?? false;
}

export function coverage(): Coverage[] {
  return INDICATORS.map((indicator) => {
    const index = indexes[indicator.code];
    return {
      code: indicator.code,
      countries: index.countries,
      points: index.points,
      minYear: index.minYear,
      maxYear: index.maxYear,
    };
  });
}

export function coverageFor(code: string): Coverage {
  const row = coverage().find((item) => item.code === code);
  if (!row) throw new Error(`Unknown indicator ${code}`);
  return row;
}

export function totalPoints(): number {
  return coverage().reduce((sum, row) => sum + row.points, 0);
}

export function countrySpan(code: string, iso3: string): { minYear: number; maxYear: number } | null {
  const points = indexes[code]?.ordered.get(iso3);
  if (!points?.length) return null;
  return { minYear: points[0][0], maxYear: points[points.length - 1][0] };
}

export function valueAt(code: string, iso3: string, year: number): number | null {
  const value = indexes[code]?.byIso.get(iso3)?.get(year);
  return value === undefined ? null : value;
}

const SUMMED = new Set([
  "conflict_deaths",
  "earthquake_deaths",
  "disaster_deaths",
  "refugee_asylum",
  "refugee_origin",
  "population",
]);

export type ContextReading = { value: number; year: number; kind?: "projection" | "preliminary" };

function readingKind(code: string, year: number): ContextReading["kind"] {
  if (isProjection(code, year)) return "projection";
  if (isPreliminary(code, year)) return "preliminary";
  return undefined;
}

/** Latest country-year at or before `year`, or the exact year when carryForward is false. */
export function contextReading(
  code: string,
  iso3: string | null,
  year: number,
  carryForward: boolean,
): ContextReading | null {
  const index = indexes[code];
  if (!index) return null;
  if (iso3) {
    const points = index.ordered.get(iso3) ?? [];
    if (!carryForward) {
      const value = index.byIso.get(iso3)?.get(year);
      return value === undefined ? null : { value, year, kind: readingKind(code, year) };
    }
    let found: ContextReading | null = null;
    for (const [pointYear, value] of points) {
      if (pointYear <= year && (found === null || pointYear > found.year)) {
        found = { value, year: pointYear, kind: readingKind(code, pointYear) };
      }
    }
    return found;
  }
  const years = [...index.yearCounts.keys()].filter((item) => (carryForward ? item <= year : item === year));
  const chosen = years.length ? Math.max(...years) : null;
  if (chosen === null) return null;
  let total = 0;
  let count = 0;
  for (const values of index.byIso.values()) {
    const value = values.get(chosen);
    if (value === undefined) continue;
    total += value;
    count += 1;
  }
  if (!count) return null;
  return { value: SUMMED.has(code) ? total : total / count, year: chosen, kind: readingKind(code, chosen) };
}

/** Sum counts and average rates across the selected countries. An empty list is the world aggregate. */
export function contextAggregate(
  code: string,
  isos: string[],
  year: number,
  carryForward: boolean,
): ContextReading | null {
  if (!isos.length) return contextReading(code, null, year, carryForward);
  const readings = isos
    .map((iso) => contextReading(code, iso, year, carryForward))
    .filter((row): row is ContextReading => Boolean(row));
  if (!readings.length) return null;
  const value = SUMMED.has(code)
    ? readings.reduce((sum, row) => sum + row.value, 0)
    : readings.reduce((sum, row) => sum + row.value, 0) / readings.length;
  const earliest = readings.reduce((min, row) => (row.year < min.year ? row : min));
  return { value, year: earliest.year, kind: readings.find((row) => row.kind)?.kind };
}

/** One reading per country. Daily dates carry the latest year at or before the requested year. */
export function seriesReadings(
  code: string,
  year: number,
  carryForward: boolean,
): { iso3: string; value: number; year: number }[] {
  const index = indexes[code];
  if (!index) return [];
  const rows: { iso3: string; value: number; year: number }[] = [];
  for (const iso of index.ordered.keys()) {
    const reading = contextReading(code, iso, year, carryForward);
    if (!reading) continue;
    rows.push({ iso3: iso, value: reading.value, year: reading.year });
  }
  rows.sort((a, b) => b.value - a.value || a.iso3.localeCompare(b.iso3));
  return rows;
}

export function priorPoint(
  code: string,
  iso3: string,
  year: number,
): { year: number; value: number } | null {
  const pts = indexes[code]?.ordered.get(iso3);
  if (!pts) return null;
  let prior: { year: number; value: number } | null = null;
  for (const [y, value] of pts) {
    if (y >= year) break;
    prior = { year: y, value };
  }
  return prior;
}

export function countriesInYear(code: string, year: number): number {
  return indexes[code]?.yearCounts.get(year) ?? 0;
}

export function peakCountries(code: string): number {
  let peak = 0;
  for (const count of indexes[code]?.yearCounts.values() ?? []) {
    if (count > peak) peak = count;
  }
  return peak;
}

/** Latest year that still has broad country coverage, skipping preliminary years. */
export function defaultYear(code: string): number {
  const index = indexes[code];
  const peak = peakCountries(code);
  const threshold = peak * 0.75;
  let best: number | null = null;
  for (const [year, count] of index.yearCounts) {
    if (count < threshold || isPreliminary(code, year)) continue;
    if (best === null || year > best) best = year;
  }
  return best ?? index.maxYear;
}

export type CountrySource = {
  code: string;
  short: string;
  category: string;
  relevance: number;
  latestYear: number | null;
  latestValue: number | null;
  priorYear: number | null;
  priorValue: number | null;
};

/** Every warehouse series for one country, highest relevance first. A missing row stays empty. */
export function sourcesForCountry(iso3: string, preferred: string[] = [], category = ""): CountrySource[] {
  const prefer = new Set(preferred);
  const rows = INDICATORS.map((indicator) => {
    const pts = [...(indexes[indicator.code]?.ordered.get(iso3) ?? [])].sort((a, b) => a[0] - b[0]);
    const last = pts.at(-1) ?? null;
    const prev = pts.length > 1 ? pts[pts.length - 2] : null;
    let relevance = last ? 20 + Math.min(12, Math.max(0, last[0] - 2014)) : 0;
    if (prefer.has(indicator.code)) relevance += 80;
    if (category && indicator.category === category) relevance += 15;
    return {
      code: indicator.code,
      short: indicator.short,
      category: indicator.category,
      relevance,
      latestYear: last ? last[0] : null,
      latestValue: last ? last[1] : null,
      priorYear: prev ? prev[0] : null,
      priorValue: prev ? prev[1] : null,
    };
  });
  rows.sort((a, b) => b.relevance - a.relevance || a.short.localeCompare(b.short));
  return rows;
}

export function searchCountries(query: string, limit = 6): Country[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return COUNTRIES.filter(
    (country) =>
      country.name.toLowerCase().includes(needle) || country.iso3.toLowerCase().includes(needle),
  ).slice(0, limit);
}

export type RankRow = {
  iso3: string;
  name: string;
  value: number;
  previous: { year: number; value: number } | null;
  yoy: number | null;
};

export type CompareCell = { iso3: string; value: number | null };
export type CompareRow = {
  code: string;
  cells: CompareCell[];
  high: string | null;
  low: string | null;
  spread: number | null;
};

/** One row per series for the same year, so pinned countries share a scale. */
export function compareCountries(isos: string[], year: number, codes: string[] = INDICATORS.map((item) => item.code)): CompareRow[] {
  return codes.map((code) => {
    const cells = isos.map((iso3) => ({ iso3, value: valueAt(code, iso3, year) }));
    const present = cells.filter((cell): cell is { iso3: string; value: number } => cell.value !== null);
    if (present.length < 2) {
      return { code, cells, high: present[0]?.iso3 ?? null, low: present[0]?.iso3 ?? null, spread: null };
    }
    let high = present[0];
    let low = present[0];
    for (const cell of present) {
      if (cell.value > high.value) high = cell;
      if (cell.value < low.value) low = cell;
    }
    return {
      code,
      cells,
      high: high.iso3,
      low: low.iso3,
      spread: high.iso3 === low.iso3 ? 0 : high.value - low.value,
    };
  });
}

export function ranking(code: string, year: number): RankRow[] {
  const index = indexes[code];
  if (!index) return [];
  const rows: RankRow[] = [];
  for (const [iso3, values] of index.byIso) {
    if (!values.has(year)) continue;
    const value = values.get(year)!;
    const previous = priorPoint(code, iso3, year);
    const yoy =
      previous && previous.value !== 0 ? (value - previous.value) / Math.abs(previous.value) : null;
    rows.push({
      iso3,
      name: countryByIso.get(iso3)?.name ?? iso3,
      value,
      previous,
      yoy,
    });
  }
  rows.sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  return rows;
}

export type YearSummary = {
  n: number;
  above: number;
  median: number | null;
  top: RankRow[];
};

export function yearSummary(code: string, year: number): YearSummary {
  const rows = ranking(code, year);
  const values = rows.map((row) => row.value).sort((a, b) => a - b);
  const median = values.length ? values[Math.floor((values.length - 1) / 2)] : null;
  const above = rows.reduce((count, row) => count + (row.value > 0 ? 1 : 0), 0);
  return { n: rows.length, above, median, top: rows.slice(0, 3) };
}

export function formatValue(value: number, indicator: Indicator): string {
  const body = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: indicator.decimals,
    maximumFractionDigits: indicator.decimals,
  });
  if (indicator.code === "gdp_per_capita") return `$${body}`;
  if (value < 0) return `−${body}`;
  if (indicator.scale === "diverging" && value > 0) return `+${body}`;
  return body;
}

function compactAxis(abs: number): string {
  let amount = abs;
  let suffix = "";
  if (abs >= 1_000_000_000) {
    amount = abs / 1_000_000_000;
    suffix = "B";
  } else if (abs >= 1_000_000) {
    amount = abs / 1_000_000;
    suffix = "M";
  } else if (abs >= 10_000) {
    amount = abs / 1_000;
    suffix = "k";
  } else {
    return abs.toLocaleString("en-US", { maximumFractionDigits: 1 });
  }
  const digits = amount >= 100 ? 0 : 1;
  return `${amount.toFixed(digits).replace(/\.0$/, "")}${suffix}`;
}

function axisUnit(indicator: Indicator): string {
  if (indicator.unit.startsWith("liter")) return "L";
  if (indicator.unit.startsWith("kcal")) return "kcal";
  if (indicator.unit.startsWith("°")) return "°C";
  if (indicator.unit === "percent") return "%";
  if (indicator.unit === "years") return "yr";
  if (indicator.unit === "per 100,000") return "/100k";
  return "";
}

/** Compact axis tick with the series unit, such as $45k or 8.7 L. */
export function formatAxis(value: number, indicator: Indicator): string {
  if (!Number.isFinite(value)) return "";
  const sign = value < 0 ? "−" : "";
  const body = compactAxis(Math.abs(value));
  if (indicator.code === "gdp_per_capita") return `${sign}$${body}`;
  const unit = axisUnit(indicator);
  return unit ? `${sign}${body} ${unit}` : `${sign}${body}`;
}

export function formatWithUnit(value: number, indicator: Indicator): string {
  const formatted = formatValue(value, indicator);
  if (indicator.code === "gdp_per_capita") return formatted;
  return `${formatted} ${indicator.unit}`;
}

export function formatDelta(
  current: number,
  prior: { year: number; value: number } | null,
): string | null {
  if (!prior) return null;
  if (prior.value === 0) {
    return current === 0 ? `still 0 since ${prior.year}` : `up from 0 in ${prior.year}`;
  }
  const pct = ((current - prior.value) / Math.abs(prior.value)) * 100;
  if (!Number.isFinite(pct)) return null;
  const digits = Math.abs(pct) >= 100 ? 0 : 1;
  const sign = pct > 0 ? "+" : pct < 0 ? "−" : "";
  return `${sign}${Math.abs(pct).toFixed(digits)}% vs ${prior.year}`;
}

export function trendRows(code: string, isos: string[]): Array<Record<string, number | null> & { year: number }> {
  const years = new Set<number>();
  for (const iso of isos) {
    for (const [year] of indexes[code]?.ordered.get(iso) ?? []) years.add(year);
  }
  return [...years].sort((a, b) => a - b).map((year) => {
    const row: Record<string, number | null> & { year: number } = { year };
    for (const iso of isos) row[iso] = valueAt(code, iso, year);
    return row;
  });
}

/** A second series for the chart, only when it shares a year with the first for this country. */
export function overlayFor(iso3: string, primary: string, assigned: string[] = []): string | null {
  if (!primary || !indexes[primary]) return null;
  const years = new Set((indexes[primary].ordered.get(iso3) ?? []).map((point) => point[0]));
  if (!iso3 || years.size === 0) {
    return assigned.find((code) => code !== primary && indexes[code]) ?? null;
  }
  let category = "";
  try {
    category = indicatorByCode(primary).category;
  } catch {
    category = "";
  }
  const ordered = [
    ...assigned.filter((code) => code !== primary),
    ...INDICATORS.map((item) => item.code).filter(
      (code) => code !== primary && indicatorByCode(code).category === category,
    ),
  ];
  const seen = new Set<string>();
  for (const code of ordered) {
    if (seen.has(code) || !indexes[code]) continue;
    seen.add(code);
    const shares = (indexes[code].ordered.get(iso3) ?? []).some(([year]) => years.has(year));
    if (shares) return code;
  }
  return null;
}

export type SeriesScale = "raw" | "index" | "change";

/** Several series on one chart. Index and change put mixed units on one axis. */
export function multiSeriesRows(codes: string[], isos: string[], scale: SeriesScale = "raw") {
  const years = new Set<number>();
  for (const code of codes) {
    for (const iso of isos) {
      for (const [year] of indexes[code]?.ordered.get(iso) ?? []) years.add(year);
    }
  }
  const sorted = [...years].sort((a, b) => a - b);
  const keys: string[] = [];
  const raw: Record<string, (number | null)[]> = {};
  for (const code of codes) {
    for (const iso of isos) {
      const key = `${iso}|${code}`;
      keys.push(key);
      raw[key] = sorted.map((year) => valueAt(code, iso, year));
    }
  }
  function normalize(values: (number | null)[]) {
    const nums = values.filter((value): value is number => value != null && Number.isFinite(value));
    if (!nums.length || scale === "raw") return values;
    if (scale === "index") {
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      const span = max - min || 1;
      return values.map((value) => (value == null ? null : ((value - min) / span) * 100));
    }
    const first = nums[0];
    if (!first) return values.map(() => null);
    return values.map((value) => (value == null ? null : ((value - first) / Math.abs(first)) * 100));
  }
  const scaled = Object.fromEntries(keys.map((key) => [key, normalize(raw[key])]));
  return sorted.map((year, index) => {
    const row: Record<string, number | null> & { year: number } = { year };
    for (const key of keys) row[key] = scaled[key][index];
    return row;
  });
}

/** Primary series and a compare series for the same countries, so a chart can use two axes. */
export function dualSeriesRows(primary: string, compare: string, isos: string[]): Array<Record<string, number | null> & { year: number }> {
  const years = new Set<number>();
  for (const code of [primary, compare]) {
    for (const iso of isos) {
      for (const [year] of indexes[code]?.ordered.get(iso) ?? []) years.add(year);
    }
  }
  return [...years].sort((a, b) => a - b).map((year) => {
    const row: Record<string, number | null> & { year: number } = { year };
    for (const iso of isos) {
      row[`${iso}|${primary}`] = valueAt(primary, iso, year);
      row[`${iso}|${compare}`] = valueAt(compare, iso, year);
    }
    return row;
  });
}

export function overlayRows(iso3: string, left: string, right: string) {
  const years = new Set<number>();
  for (const [year] of indexes[left]?.ordered.get(iso3) ?? []) years.add(year);
  for (const [year] of indexes[right]?.ordered.get(iso3) ?? []) years.add(year);
  return [...years].sort((a, b) => a - b).map((year) => ({
    year,
    left: valueAt(left, iso3, year),
    right: valueAt(right, iso3, year),
  }));
}

export type ScatterPoint = { iso3: string; name: string; x: number; y: number };

export function scatterPoints(xCode: string, yCode: string, year: number): ScatterPoint[] {
  const points: ScatterPoint[] = [];
  for (const [iso3, values] of indexes[xCode]?.byIso ?? []) {
    if (!values.has(year)) continue;
    const y = valueAt(yCode, iso3, year);
    if (y === null) continue;
    points.push({
      iso3,
      name: countryByIso.get(iso3)?.name ?? iso3,
      x: values.get(year)!,
      y,
    });
  }
  return points;
}

export function pairedYears(iso3: string, xCode: string, yCode: string): ScatterPoint[] {
  const points: ScatterPoint[] = [];
  const name = countryByIso.get(iso3)?.name ?? iso3;
  for (const [year, x] of indexes[xCode]?.ordered.get(iso3) ?? []) {
    const y = valueAt(yCode, iso3, year);
    if (y === null) continue;
    points.push({ iso3, name: String(year), x, y });
  }
  return points;
}

export function pearson(points: { x: number; y: number }[]): { r: number; n: number } | null {
  const n = points.length;
  if (n < 8) return null;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const point of points) {
    sx += point.x;
    sy += point.y;
    sxx += point.x * point.x;
    syy += point.y * point.y;
    sxy += point.x * point.y;
  }
  const num = n * sxy - sx * sy;
  const den = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
  if (!Number.isFinite(den) || den === 0) return null;
  return { r: num / den, n };
}

export type ColorStats = { low: number; high: number; min: number; max: number };

export function colorStats(values: number[], scale: Scale): ColorStats | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const at = (p: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))];
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  if (scale === "diverging") {
    const edge = Math.max(Math.abs(at(0.05)), Math.abs(at(0.95)), 0.01);
    return { low: -edge, high: edge, min, max };
  }
  return { low: min, high: at(0.95), min, max };
}

const SEQ = ["#efe6d6", "#efc7a4", "#d46a32", "#7c3014"];
const DIV_NEG = "#3e5c73";
const DIV_MID = "#efe6d6";
const DIV_POS = "#b4532a";

function mix(a: string, b: string, t: number): string {
  const parse = (hex: string) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  const from = parse(a);
  const to = parse(b);
  const clamped = Math.min(1, Math.max(0, t));
  const channels = from.map((channel, index) => Math.round(channel + (to[index] - channel) * clamped));
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function sequential(t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  if (clamped < 0.5) return mix(SEQ[0], SEQ[1], clamped / 0.5);
  if (clamped < 0.82) return mix(SEQ[1], SEQ[2], (clamped - 0.5) / 0.32);
  return mix(SEQ[2], SEQ[3], (clamped - 0.82) / 0.18);
}

export const NO_DATA = "#d9d2c6";
export const MAP_OCEAN = "#e7e1d4";
export const SERIES = ["#1c1915", "#b4532a", "#3e5c73", "#6b7c4a", "#8a6232"];

export function paintColor(value: number | null, stats: ColorStats | null, indicator: Indicator): string {
  if (value === null || !stats) return NO_DATA;
  if (indicator.scale === "diverging") {
    const t = Math.max(-1, Math.min(1, value / (stats.high || 1)));
    return t < 0 ? mix(DIV_NEG, DIV_MID, 1 + t) : mix(DIV_MID, DIV_POS, t);
  }
  const transform = (v: number) => (indicator.transform === "sqrt" ? Math.sqrt(Math.max(0, v)) : v);
  const low = transform(stats.low);
  const high = transform(Math.max(stats.high, stats.low));
  const t = high === low ? 0.5 : (transform(value) - low) / (high - low);
  return sequential(t);
}
