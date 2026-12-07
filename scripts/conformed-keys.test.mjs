import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const migrationsDir = join(root, "migrations");

const EXEMPT = new Set([
  "public.dim_date",
  "public.dim_country",
  "public.dim_topic",
  "public.migration_audits",
  "public._migrations",
  "public.data_sources",
  "public.indicators",
  "public.locations",
  "public.conflicts",
  "public.topic_date",
  "public.topic_country",
  "public.key_gaps",
  "public.country_alias",
  "public.topic_redirects",
]);

test("every warehouse table carries the conformed date, country, and topic keys", async () => {
  const names = (await readdir(migrationsDir)).filter((name) => name.endsWith(".sql")).sort();
  const db = new PGlite();
  await db.waitReady;
  for (const name of names) {
    const sql = await readFile(join(migrationsDir, name), "utf8");
    await db.exec(sql);
  }

  const tables = await db.query(`
    select table_schema || '.' || table_name as name
    from information_schema.tables
    where table_schema in ('public', 'archive') and table_type = 'BASE TABLE'
    order by 1
  `);
  const missing = [];
  for (const row of tables.rows) {
    if (EXEMPT.has(row.name)) continue;
    const columns = await db.query(
      `select column_name, data_type
       from information_schema.columns
       where table_schema || '.' || table_name = $1
         and column_name in ('date_key', 'country_code', 'topic_slug')`,
      [row.name],
    );
    const found = new Map(columns.rows.map((column) => [column.column_name, column.data_type]));
    for (const name of ["date_key", "country_code", "topic_slug"]) {
      if (found.get(name) !== "text") missing.push(`${row.name}.${name}`);
    }
  }
  assert.deepEqual(missing, []);
  const bridges = await db.query(`
    select table_name, column_name
    from information_schema.columns
    where table_schema = 'public' and table_name in ('topic_date', 'topic_country')
      and column_name in ('date_key', 'country_code', 'topic_slug')
  `);
  const bridgeKeys = bridges.rows.map((row) => `${row.table_name}.${row.column_name}`).sort();
  assert.deepEqual(bridgeKeys, [
    "topic_country.country_code",
    "topic_country.date_key",
    "topic_country.topic_slug",
    "topic_date.date_key",
    "topic_date.topic_slug",
  ]);

  const years = await db.query(`
    select count(*)::int as years
    from dim_date
    where grain = 'year' and year between 1930 and 2026
  `);
  assert.equal(years.rows[0].years, 97);
  const days = await db.query(`
    select count(*)::int as days
    from dim_date
    where grain = 'day' and day between date '2026-11-01' and date '2026-12-31'
  `);
  assert.equal(days.rows[0].days, 61);
  const florida = await db.query(`select parent_code, iso3, level from dim_country where code = 'US-FL'`);
  assert.equal(florida.rows[0].parent_code, "USA");
  assert.equal(florida.rows[0].iso3, "USA");
  assert.equal(florida.rows[0].level, "region");

  const joined = await db.query(`
    select count(*)::int as findings
    from interest_findings as finding
    join dim_date as dated on dated.date_key = finding.date_key and dated.grain = 'day'
    join dim_topic as topic on topic.slug = finding.topic_slug
  `);
  const keyed = await db.query(`
    select count(*)::int as findings
    from interest_findings
    where report_slug is not null and observed_on >= date '2026-11-01'
  `);
  assert.equal(joined.rows[0].findings, keyed.rows[0].findings);
  assert.ok(joined.rows[0].findings > 0);

  const view = await db.query(`select series, iso3, grain, year, day, value, unit, source, flag from fact_observation`);
  assert.equal(view.rows.length, 0);

  await db.query(`
    insert into indicators (code, name, unit) values ('population', 'Population', 'people')
  `);
  await db.query(`
    insert into observations (year, indicator_id, value, is_estimate, date_key, country_code)
    select 2026, id, 349035484, true, 'Y:2026', 'USA' from indicators where code = 'population'
  `);
  const fact = await db.query(`
    select series, iso3, region, grain, year, day, flag
    from fact_observation
    where series = 'population' and iso3 = 'USA' and year = 2026
  `);
  assert.equal(fact.rows[0].grain, "year");
  assert.equal(fact.rows[0].flag, "estimate");
  assert.equal(fact.rows[0].region, "USA");
  assert.equal(fact.rows[0].day, null);

  const bridge = await db.query(`
    select mentions
    from topic_country
    join dim_country as country on country.code = topic_country.country_code
    join dim_date as dated on dated.date_key = topic_country.date_key
    where topic_slug = 'ukraine-battle-deaths' and country.iso3 = 'UKR' and dated.grain = 'day'
    order by mentions desc
    limit 1
  `);
  assert.ok(bridge.rows.length > 0);

  await db.close();
});
