// @ts-nocheck
/** What each published series can honestly cover. Years outside the window are gaps, not guesses. */

export const YEAR_MIN = 1930;
export const YEAR_MAX = 2026;
export const DAILY_START = "2026-11-01";

export const SERIES_RULES = {
  homicide_rate_per_100k: { modernStart: 1990, unit: [0, 150], daily: false, publisher: "UNODC via Our World in Data" },
  calorie_supply: { modernStart: 1961, historicalFrom: 1270, unit: [800, 6000], daily: false, publisher: "FAO and long-run food reconstructions via Our World in Data" },
  conflict_deaths: { modernStart: 1989, unit: [0, 2_000_000], daily: false, publisher: "UCDP annual deaths via Our World in Data" },
  gdp_per_capita: { modernStart: 1990, unit: [0, 300_000], daily: false, publisher: "World Bank and Maddison via Our World in Data" },
  alcohol_per_capita: { modernStart: 2000, unit: [0, 30], daily: false, publisher: "WHO via Our World in Data" },
  temperature_anomaly: { modernStart: 1940, unit: [-8, 8], daily: false, publisher: "Berkeley Earth via Our World in Data" },
  earthquake_deaths: { modernStart: 1900, historicalFrom: 1500, unit: [0, 2_000_000], daily: false, publisher: "EM-DAT annual totals via Our World in Data" },
  disaster_deaths: { modernStart: 1900, unit: [0, 5_000_000], daily: false, publisher: "EM-DAT annual totals via Our World in Data" },
  food_insecurity: { modernStart: 2015, unit: [0, 100], daily: false, publisher: "FAO via Our World in Data" },
  refugee_asylum: { modernStart: 1951, unit: [0, 50_000_000], daily: false, publisher: "UNHCR via Our World in Data" },
  refugee_origin: { modernStart: 1960, unit: [0, 50_000_000], daily: false, publisher: "UNHCR via Our World in Data" },
  population: { modernStart: 1950, historicalFrom: 1930, unit: [1, 2_000_000_000], daily: false, publisher: "UN WPP via Our World in Data" },
  life_expectancy: { modernStart: 1950, historicalFrom: 1930, unit: [10, 100], daily: false, publisher: "UN WPP via Our World in Data" },
  cannabis_prevalence: { modernStart: 1990, unit: [0, 80], daily: false, publisher: "UNODC World Drug Report 2026, table 1.2" },
  cocaine_prevalence: { modernStart: 1990, unit: [0, 80], daily: false, publisher: "UNODC World Drug Report 2026, table 1.2" },
  amphetamine_prevalence: { modernStart: 1990, unit: [0, 80], daily: false, publisher: "UNODC World Drug Report 2026, table 1.2" },
  opioid_prevalence: { modernStart: 1990, unit: [0, 80], daily: false, publisher: "UNODC World Drug Report 2026, table 1.2" },
  urban_population_share: { modernStart: 1950, unit: [0, 100], daily: false, publisher: "UN World Urbanization Prospects via Our World in Data" },
  fertility_rate: { modernStart: 1950, historicalFrom: 1930, unit: [0, 10], daily: false, publisher: "UN WPP via Our World in Data" },
  old_age_dependency: { modernStart: 1950, unit: [0, 120], daily: false, publisher: "UN WPP via Our World in Data" },
  maddison_gdp_per_capita: { modernStart: 1930, unit: [0, 300_000], daily: false, publisher: "Maddison Project via Our World in Data" },
  median_age: { modernStart: 1950, unit: [10, 70], daily: false, publisher: "UN WPP via Our World in Data" },
  net_migration: { modernStart: 1960, unit: [-20_000_000, 20_000_000], daily: false, publisher: "World Bank WDI SM.POP.NETM" },
  migrant_stock_share: { modernStart: 1990, unit: [0, 100], daily: false, publisher: "UN DESA via Our World in Data" },
  high_tech_export_share: { modernStart: 2007, unit: [0, 100], daily: false, publisher: "World Bank WDI TX.VAL.TECH.MF.ZS" },
  conflict_idps: { modernStart: 1993, unit: [0, 50_000_000], daily: false, publisher: "UNHCR via Our World in Data" },
};

export function daySpan(start, end) {
  const days = [];
  const cursor = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (cursor <= last) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

export function auditSeries(code, byCountry, rules) {
  const rule = rules[code] ?? { modernStart: YEAR_MIN, unit: [-Infinity, Infinity], daily: false, publisher: "unpublished" };
  const [low, high] = rule.unit;
  const yearsPresent = new Set();
  let invalid = 0;
  let duplicates = 0;
  let historical = 0;
  const projectionYears = new Set();
  const historicalExamples = [];
  const countries = {};
  for (const [iso, rows] of Object.entries(byCountry ?? {})) {
    const seen = new Set();
    const have = new Set();
    for (const point of rows ?? []) {
      const year = point?.[0];
      const value = point?.[1];
      if (seen.has(year)) {
        duplicates += 1;
        invalid += 1;
        continue;
      }
      seen.add(year);
      const finite = typeof value === "number" && Number.isFinite(value);
      const inUnit = finite && value >= low && value <= high;
      const possibleYear = Number.isInteger(year) && year >= 1 && year <= YEAR_MAX;
      if (!possibleYear || !inUnit) {
        invalid += 1;
        continue;
      }
      have.add(year);
      yearsPresent.add(year);
      if (point?.[2] === 1) projectionYears.add(year);
      if (year < rule.modernStart && year >= (rule.historicalFrom ?? rule.modernStart)) {
        historical += 1;
        if (historicalExamples.length < 6) historicalExamples.push([iso, year]);
      }
    }
    let missingInside = 0;
    const missing = [];
    const last = have.size ? Math.max(...have) : rule.modernStart - 1;
    const from = Math.max(YEAR_MIN, rule.modernStart);
    const to = Math.min(YEAR_MAX, last);
    for (let year = YEAR_MIN; year <= YEAR_MAX; year += 1) {
      if (have.has(year)) continue;
      missing.push(year);
      if (year >= from && year <= to) missingInside += 1;
    }
    countries[iso] = {
      years: have.size,
      missingInside,
      latest: have.size ? Math.max(...have) : null,
      missing: yearRanges(missing),
    };
  }
  const covered = [];
  const missingYears = [];
  for (let year = YEAR_MIN; year <= YEAR_MAX; year += 1) {
    if (yearsPresent.has(year)) covered.push(year);
    else missingYears.push(year);
  }
  return {
    code,
    publisher: rule.publisher,
    modernStart: rule.modernStart,
    daily: rule.daily ? "daily" : "annual",
    countries: Object.keys(countries).length,
    yearsCovered: covered.length,
    yearsInWindow: YEAR_MAX - YEAR_MIN + 1,
    missingYears: missingYears.length,
    missingYearSample: missingYears.slice(0, 8),
    invalid,
    duplicates,
    historicalBeforeModern: historical,
    historicalExamples,
    latestYear: yearsPresent.size ? Math.max(...yearsPresent) : null,
    projectionYears: projectionYears.size,
    countriesWithInternalGaps: Object.values(countries).filter((row) => row.missingInside > 0).length,
    gaps: Object.entries(countries)
      .filter(([, row]) => row.missing.length)
      .map(([iso, row]) => ({ iso, latest: row.latest, missing: row.missing })),
  };
}

function yearRanges(years) {
  if (!years.length) return [];
  const ranges = [];
  let start = years[0];
  let previous = years[0];
  for (const year of years.slice(1)) {
    if (year === previous + 1) {
      previous = year;
      continue;
    }
    ranges.push(start === previous ? String(start) : `${start}-${previous}`);
    start = previous = year;
  }
  ranges.push(start === previous ? String(start) : `${start}-${previous}`);
  return ranges;
}

export function auditWarehouse(warehouse, rules = SERIES_RULES) {
  const series = Object.keys(rules).map((code) => auditSeries(code, warehouse.series?.[code] ?? {}, rules));
  return {
    annualWindow: [YEAR_MIN, YEAR_MAX],
    invalid: series.reduce((sum, row) => sum + row.invalid, 0),
    series,
  };
}

export function auditInterestDays(present, today) {
  const end = today < DAILY_START ? DAILY_START : today;
  const decemberEnd = end < "2026-12-01" ? "2026-12-01" : end.slice(0, 7) === "2026-12" || end > "2026-12-31" ? (end > "2026-12-31" ? "2026-12-31" : end) : end;
  const all = daySpan(DAILY_START, end > "2026-12-31" ? end : end);
  const december = daySpan("2026-12-01", decemberEnd < "2026-12-01" ? "2026-12-01" : decemberEnd);
  const have = new Set(present ?? []);
  return {
    from: DAILY_START,
    through: end,
    days: all.length,
    covered: all.filter((day) => have.has(day)).length,
    missing: all.filter((day) => !have.has(day)),
    decemberDays: december.length,
    decemberCovered: december.filter((day) => have.has(day)).length,
    decemberMissing: december.filter((day) => !have.has(day)),
  };
}
