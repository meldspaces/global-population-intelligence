#!/usr/bin/env node
/**
 * Compare the shipped snapshot with the published Our World in Data files.
 * Inserts a missing country-year when DATABASE_URL is set. Never overwrites a stored value.
 * A blank source cell stays blank. Maddison GDP is a different series and is not spliced in.
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { SERIES_RULES, YEAR_MAX, YEAR_MIN } from "./coverage-rules.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const FILES = [
  { code: "homicide_rate_per_100k", url: "https://ourworldindata.org/grapher/homicide-rate-unodc.csv", value: "Homicide rate per 100,000 population" },
  { code: "calorie_supply", url: "https://ourworldindata.org/grapher/daily-per-capita-caloric-supply.csv", value: "Daily calorie supply per person" },
  { code: "conflict_deaths", url: "https://ourworldindata.org/grapher/deaths-in-armed-conflicts-by-country.csv", value: "Deaths in armed conflicts based on where they occurred" },
  { code: "gdp_per_capita", url: "https://ourworldindata.org/grapher/gdp-per-capita-worldbank.csv", value: "GDP per capita" },
  { code: "alcohol_per_capita", url: "https://ourworldindata.org/grapher/total-alcohol-consumption-per-capita-litres-of-pure-alcohol.csv", value: "Alcohol consumption" },
  { code: "temperature_anomaly", url: "https://ourworldindata.org/grapher/annual-temperature-anomalies.csv", value: "Temperature anomaly" },
  { code: "earthquake_deaths", url: "https://ourworldindata.org/grapher/earthquake-deaths.csv", value: "Total number of deaths caused by a disaster and secondary effects - Earthquakes" },
  { code: "disaster_deaths", url: "https://ourworldindata.org/grapher/natural-disasters-deaths.csv", value: "All disasters" },
  { code: "food_insecurity", url: "https://ourworldindata.org/grapher/share-of-population-with-moderate-or-severe-food-insecurity.csv", value: "Prevalence of moderate or severe food insecurity in the total population" },
  { code: "refugee_asylum", url: "https://ourworldindata.org/grapher/refugee-population-by-country-or-territory-of-asylum.csv", value: "Refugees by country of asylum" },
  { code: "refugee_origin", url: "https://ourworldindata.org/grapher/refugee-population-by-country-or-territory-of-origin.csv", value: "Refugees by country of origin" },
  {
    code: "population",
    url: "https://ourworldindata.org/grapher/population-long-run-with-projections.csv",
    value: "Population",
    projection: "Population (projections) (Projected)",
    projectionFrom: 2024,
  },
  { code: "life_expectancy", url: "https://ourworldindata.org/grapher/life-expectancy.csv", value: "Life expectancy" },
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") field += char;
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

async function loadTable(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  const rows = parseCsv(await response.text());
  const header = rows[0] ?? [];
  return { header, rows: rows.slice(1) };
}

const warehouse = JSON.parse(await readFile(join(root, "src/lib/gpi/warehouse.json"), "utf8"));
const countries = new Set(warehouse.countries.map((country) => country.iso3));
const ahead = [];
const errors = [];

for (const file of FILES) {
  const rule = SERIES_RULES[file.code];
  const [low, high] = rule.unit;
  const have = new Map();
  for (const [iso, points] of Object.entries(warehouse.series[file.code] ?? {})) {
    have.set(iso, new Set(points.map((point) => point[0])));
  }
  let table;
  try {
    table = await loadTable(file.url);
  } catch (error) {
    errors.push(`${file.code}: ${error instanceof Error ? error.message : String(error)}`);
    continue;
  }
  const index = new Map(table.header.map((name, position) => [name, position]));
  const codeAt = index.get("Code");
  const yearAt = index.get("Year");
  const valueAt = index.get(file.value);
  const projectionAt = file.projection ? index.get(file.projection) : undefined;
  if (codeAt === undefined || yearAt === undefined || valueAt === undefined) {
    errors.push(`${file.code}: unexpected columns`);
    continue;
  }
  for (const row of table.rows) {
    const iso = row[codeAt];
    if (!iso || !countries.has(iso)) continue;
    const year = Number(row[yearAt]);
    if (!Number.isInteger(year) || year < YEAR_MIN || year > YEAR_MAX) continue;
    const projection = file.projectionFrom && year >= file.projectionFrom;
    const raw = projection ? row[projectionAt] : row[valueAt];
    if (!raw) continue;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < low || value > high) continue;
    const seen = have.get(iso);
    if (seen?.has(year)) continue;
    ahead.push({ code: file.code, iso, year, value, estimate: Boolean(projection) });
  }
}

let inserted = 0;
const databaseUrl = process.env.DATABASE_URL;
if (databaseUrl && ahead.length) {
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    const sourceByCode = new Map(warehouse.indicators.map((indicator) => [indicator.code, indicator.source]));
    for (let index = 0; index < ahead.length; index += 500) {
      const chunk = ahead.slice(index, index + 500);
      await client.query(
        `insert into dim_country (code, name, level, kind, iso3)
         select distinct item.iso, item.iso, 'country', 'country', item.iso
         from unnest($1::text[]) as item(iso)
         where item.iso ~ '^[A-Z]{3}$'
         on conflict (code) do nothing`,
        [chunk.map((cell) => cell.iso)],
      );
      const result = await client.query(
        `insert into observations (year, location_id, indicator_id, value, is_estimate, source_id, date_key, country_code)
         select item.year, locations.id, indicators.id, item.value, item.estimate, data_sources.id,
                'Y:' || item.year::text, item.iso
         from unnest($1::text[], $2::text[], $3::int[], $4::numeric[], $5::boolean[], $6::text[])
           as item(code, iso, year, value, estimate, source)
         join locations on locations.iso3 = item.iso
         join indicators on indicators.code = item.code
         join data_sources on data_sources.name = item.source
         on conflict (year, location_id, indicator_id, source_id) do nothing`,
        [
          chunk.map((cell) => cell.code),
          chunk.map((cell) => cell.iso),
          chunk.map((cell) => cell.year),
          chunk.map((cell) => cell.value),
          chunk.map((cell) => cell.estimate),
          chunk.map((cell) => sourceByCode.get(cell.code) ?? cell.code),
        ],
      );
      inserted += result.rowCount ?? 0;
    }
  } catch (error) {
    errors.push(`insert: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    await client.end().catch(() => undefined);
  }
}

const byCode = new Map();
for (const cell of ahead) {
  const row = byCode.get(cell.code) ?? { code: cell.code, cells: 0, years: [] };
  row.cells += 1;
  if (!row.years.includes(cell.year) && row.years.length < 12) row.years.push(cell.year);
  byCode.set(cell.code, row);
}

const report = {
  checked: errors.length === 0,
  inserted,
  ahead: [...byCode.values()],
  unfilled: [
    "Life expectancy in the Our World in Data file stops at 2023. 2024-2026 stay empty.",
    "Maddison GDP per capita is a different price series from the World Bank table (United States 2022 is 58,487 there and 72,828 in the stored series), so 1930-1989 was not spliced on.",
    "Conflict deaths, disaster deaths, and earthquake deaths are annual files. No daily death total was created.",
    "News days from 2026-11-01 through 2026-11-30 have no interest file. Those days stay empty.",
  ],
  errors,
};
console.log("[backfill]", `ahead ${ahead.length}`, `inserted ${inserted}`);
console.log("--- backfill ---");
console.log(JSON.stringify(report));
console.log("--- end backfill ---");
