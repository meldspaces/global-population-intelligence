#!/usr/bin/env node
/**
 * Idempotent load of the shipped country-year snapshot into PostGIS.
 * Inserts missing locations, indicators, sources, and observations.
 * Fills a null country polygon from the shipped map. Does not delete or replace a stored value.
 * Exits 0 when PostGIS is absent so the preview database can skip it.
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { mergeAddedSeries } from "./merge-series.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.log("[observations] DATABASE_URL not set — skipping.");
  process.exit(0);
}

const warehouse = JSON.parse(await readFile(join(root, "src/lib/gpi/warehouse.json"), "utf8"));
const drugs = JSON.parse(await readFile(join(root, "src/lib/gpi/drugs.json"), "utf8"));
const urban = JSON.parse(await readFile(join(root, "src/lib/gpi/urban.json"), "utf8"));
const demographics = JSON.parse(await readFile(join(root, "src/lib/gpi/demographics.json"), "utf8"));
const migrantStock = JSON.parse(await readFile(join(root, "src/lib/gpi/migrant-stock.json"), "utf8"));
const idp = JSON.parse(await readFile(join(root, "src/lib/gpi/idp.json"), "utf8"));
const additions = JSON.parse(await readFile(join(root, "src/lib/gpi/published-additions.json"), "utf8"));
const indicators = [...warehouse.indicators, ...drugs.indicators, ...urban.indicators, ...demographics.indicators, ...migrantStock.indicators, ...idp.indicators, ...(additions.indicators ?? [])];
const series = mergeAddedSeries(
  { ...warehouse.series, ...drugs.series, ...urban.series, ...demographics.series, ...migrantStock.series, ...idp.series },
  additions.series,
);
const map = JSON.parse(await readFile(join(root, "src/lib/gpi/world-110m.json"), "utf8"));
const schema = await readFile(join(root, "schema/postgres_postgis.sql"), "utf8");

const client = new pg.Client({ connectionString: databaseUrl });
await client.connect();
try {
  try {
    await client.query("CREATE EXTENSION IF NOT EXISTS postgis");
  } catch (error) {
    console.log(`[observations] postgis unavailable: ${error.message}`);
    process.exit(0);
  }

  const body = schema.replace(/CREATE EXTENSION IF NOT EXISTS postgis;\s*/i, "");
  await client.query(body);
  await client.query(`
    create unique index if not exists observations_cell_key
    on observations (year, location_id, indicator_id, source_id)
  `).catch((error) => {
    console.log(`[observations] cell index left as it is: ${error.message}`);
  });

  const before = await client.query("select count(*)::int as n from observations");
  console.log(`[observations] before ${before.rows[0].n}`);

  const sourceIds = new Map();
  for (const indicator of indicators) {
    const name = indicator.source || indicator.code;
    if (sourceIds.has(name)) continue;
    const row = await client.query(
      `insert into data_sources (name, url, notes)
       values ($1, $2, $3)
       on conflict (name) do update set url = coalesce(data_sources.url, excluded.url)
       returning id`,
      [name, indicator.sourceUrl || null, indicator.citation || null],
    );
    sourceIds.set(name, row.rows[0].id);
  }

  const indicatorIds = new Map();
  for (const indicator of indicators) {
    const sourceId = sourceIds.get(indicator.source || indicator.code);
    const row = await client.query(
      `insert into indicators (code, name, category, unit, description)
       values ($1, $2, $3, $4, $5)
       on conflict (code) do update set
         name = indicators.name,
         unit = coalesce(indicators.unit, excluded.unit)
       returning id`,
      [indicator.code, indicator.name, indicator.category, indicator.unit, indicator.citation || null],
    );
    indicatorIds.set(indicator.code, { id: row.rows[0].id, sourceId });
  }

  await client.query(
    `insert into locations (iso3, name, level)
     select iso3, name, 'country'
     from unnest($1::text[], $2::text[]) as country(iso3, name)
     where not exists (select 1 from locations existing where existing.iso3 = country.iso3)`,
    [warehouse.countries.map((country) => country.iso3), warehouse.countries.map((country) => country.name)],
  );

  const locations = await client.query(
    `select distinct on (iso3) id, iso3 from locations where iso3 is not null order by iso3, id`,
  );
  const locationIds = new Map(locations.rows.map((row) => [row.iso3, row.id]));

  let polygons = 0;
  for (const feature of map.features ?? []) {
    const iso3 = feature?.properties?.iso3;
    const locationId = locationIds.get(iso3);
    if (!locationId || !feature.geometry) continue;
    try {
      const updated = await client.query(
        `update locations
         set geom = ST_SetSRID(ST_GeomFromGeoJSON($2), 4326)
         where id = $1 and geom is null`,
        [locationId, JSON.stringify(feature.geometry)],
      );
      polygons += updated.rowCount ?? 0;
    } catch (error) {
      console.log(`[observations] geom skipped ${iso3}: ${error.message}`);
    }
  }

  const years = [];
  const locationKeys = [];
  const indicatorKeys = [];
  const values = [];
  const estimates = [];
  const sources = [];
  const isos = [];
  for (const [code, byCountry] of Object.entries(series)) {
    const indicator = indicatorIds.get(code);
    if (!indicator) continue;
    for (const [iso3, points] of Object.entries(byCountry)) {
      const locationId = locationIds.get(iso3);
      if (!locationId) continue;
      for (const [year, value, flag] of points) {
        if (typeof value !== "number" || Number.isNaN(value)) continue;
        years.push(year);
        locationKeys.push(locationId);
        indicatorKeys.push(indicator.id);
        values.push(value);
        estimates.push(flag === 1 || (code === "conflict_deaths" && year >= 2026));
        sources.push(indicator.sourceId);
        isos.push(iso3);
      }
    }
  }

  await client.query(
    `insert into dim_country (code, name, level, kind, iso3)
     select distinct on (iso3) iso3, name, 'country', 'country', iso3
     from locations
     where iso3 ~ '^[A-Z]{3}$'
     order by iso3, id
     on conflict (code) do nothing`,
  ).catch((error) => {
    console.log(`[observations] dim_country left as it is: ${error.message}`);
  });

  const chunk = 2000;
  let inserted = 0;
  for (let index = 0; index < years.length; index += chunk) {
    const end = index + chunk;
    const result = await client.query(
      `insert into observations (year, location_id, indicator_id, value, is_estimate, source_id, date_key, country_code)
       select year, location_id, indicator_id, value, is_estimate, source_id,
              case when year between 1 and 2026 then 'Y:' || year::text else null end,
              iso3
       from unnest($1::int[], $2::int[], $3::int[], $4::numeric[], $5::boolean[], $6::int[], $7::text[])
         as row(year, location_id, indicator_id, value, is_estimate, source_id, iso3)
       on conflict (year, location_id, indicator_id, source_id) do nothing`,
      [
        years.slice(index, end),
        locationKeys.slice(index, end),
        indicatorKeys.slice(index, end),
        values.slice(index, end),
        estimates.slice(index, end),
        sources.slice(index, end),
        isos.slice(index, end),
      ],
    );
    inserted += result.rowCount ?? 0;
  }

  try {
    await client.query(`alter table subdivisions add column if not exists geom geometry(Geometry, 4326)`);
    const states = JSON.parse(await readFile(join(root, "public/geo/us-states.json"), "utf8"));
    for (const feature of states.features ?? []) {
      await client.query(
        `update subdivisions set geom = ST_SetSRID(ST_GeomFromGeoJSON($2), 4326)
         where code = $1 and geom is null`,
        [feature.properties.code, JSON.stringify(feature.geometry)],
      );
    }
  } catch (error) {
    console.log(`[observations] subdivisions skipped: ${error.message}`);
  }

  const after = await client.query("select count(*)::int as n from observations");
  const located = await client.query("select count(*)::int as n from locations where geom is not null");
  console.log(
    `[observations] file ${years.length}, inserted ${inserted}, polygons ${polygons}, after ${after.rows[0].n}, with geom ${located.rows[0].n}`,
  );
} finally {
  await client.end();
}
