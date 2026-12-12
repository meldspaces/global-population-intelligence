#!/usr/bin/env node
/**
 * Fill date_key, country_code, and topic_slug from values already stored on the row.
 * A row that cannot be keyed without a guess is written to key_gaps and left null.
 *
 *   node scripts/generate-keys.mjs
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import pg from "pg";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const EXEMPT = new Set([
  "dim_date",
  "dim_country",
  "dim_topic",
  "migration_audits",
  "_migrations",
  "data_sources",
  "indicators",
  "locations",
  "conflicts",
  "key_gaps",
  "country_alias",
  "topic_date",
  "topic_country",
  "dim_outlet",
]);

const DATE_COLUMNS = ["observed_on", "as_of", "published_on", "posted_at", "bias_checked_on", "checked_at", "created_at", "updated_at"];
const YEAR_COLUMNS = ["year", "focus_year", "latest_year", "min_year"];
const ISO3_COLUMNS = ["iso3", "focus_iso", "country_iso3"];
const ISO2_COLUMNS = ["country", "iso2"];
const NAME_COLUMNS = ["place_name"];
const TOPIC_COLUMNS = ["report_slug", "slug", "topic"];
const TEXT_COLUMNS = ["note", "summary", "title", "dek", "label", "topic", "place_name", "reason"];

function quoteIdent(name) {
  return `"${String(name).replaceAll('"', '""')}"`;
}

function quoteTable(schema, table) {
  return `${quoteIdent(schema)}.${quoteIdent(table)}`;
}

function changed(result) {
  if (typeof result.rowCount === "number") return result.rowCount;
  if (typeof result.affectedRows === "number") return result.affectedRows;
  return 0;
}

export async function generateKeys(db) {
  await seedAliases(db);
  const tables = await factTables(db);
  const report = [];
  for (const table of tables) {
    await ensureKeyColumns(db, table);
    const columns = await columnSet(db, table);
    const pk = await primaryKey(db, table);
    const rowKey = pk.length ? pk.map((column) => `t.${quoteIdent(column)}::text`).join(` || '|' || `) : "t.ctid::text";
    const generatedDate = await fillDates(db, table, columns);
    const generatedCountry = await fillCountries(db, table, columns, rowKey);
    const generatedTopic = await fillTopics(db, table, columns);
    await recordGaps(db, table, columns, rowKey);
    const unresolvedRows = await db.query(
      `select count(*)::int as n from key_gaps where table_schema = $1 and table_name = $2`,
      [table.schema, table.name],
    );
    const unresolved = unresolvedRows.rows[0]?.n ?? 0;
    report.push({
      table: `${table.schema}.${table.name}`,
      generatedDate,
      generatedCountry,
      generatedTopic,
      unresolved,
    });
  }
  return report;
}

async function seedAliases(db) {
  const iso2 = JSON.parse(await readFile(join(root, "src/lib/gpi/iso2.json"), "utf8"));
  const warehouse = JSON.parse(await readFile(join(root, "src/lib/gpi/warehouse.json"), "utf8"));
  const grouped = new Map();
  function add(alias, iso3) {
    const text = String(alias ?? "").trim();
    if (!text || !iso3) return;
    const key = text.toLowerCase();
    const entry = grouped.get(key) ?? { alias: text, isos: new Set() };
    entry.isos.add(iso3);
    grouped.set(key, entry);
  }
  for (const [alias, iso3] of Object.entries(iso2)) add(alias.toUpperCase(), iso3);
  for (const country of warehouse.countries ?? []) add(country.name, country.iso3);
  const stored = await db.query(`select name, code from dim_country`);
  for (const row of stored.rows) add(row.name, row.code);
  const unique = [...grouped.values()].filter((entry) => entry.isos.size === 1);
  if (!unique.length) return;
  await db.query(
    `insert into country_alias (alias, iso3)
     select alias, iso3
     from unnest($1::text[], $2::text[]) as pair(alias, iso3)
     on conflict (alias) do update set iso3 = excluded.iso3`,
    [unique.map((entry) => entry.alias), unique.map((entry) => [...entry.isos][0])],
  );
}

async function factTables(db) {
  const result = await db.query(
    `select table_schema as schema, table_name as name
     from information_schema.tables
     where table_schema in ('public', 'archive') and table_type = 'BASE TABLE'
     order by table_schema, table_name`,
  );
  return result.rows.filter((table) => !EXEMPT.has(table.name));
}

async function columnSet(db, table) {
  const result = await db.query(
    `select column_name, data_type
     from information_schema.columns
     where table_schema = $1 and table_name = $2`,
    [table.schema, table.name],
  );
  return new Map(result.rows.map((row) => [row.column_name, row.data_type]));
}

async function primaryKey(db, table) {
  const result = await db.query(
    `select attribute.attname as name
     from pg_index index
     join pg_attribute attribute
       on attribute.attrelid = index.indrelid and attribute.attnum = any(index.indkey)
     where index.indrelid = $1::regclass and index.indisprimary
     order by array_position(index.indkey, attribute.attnum)`,
    [`${table.schema}.${table.name}`],
  );
  return result.rows.map((row) => row.name);
}

async function ensureKeyColumns(db, table) {
  const relation = quoteTable(table.schema, table.name);
  for (const column of ["date_key", "country_code", "topic_slug"]) {
    await db.query(`alter table ${relation} add column if not exists ${quoteIdent(column)} text`);
    const existing = await db.query(
      `select fk.conname
       from pg_constraint fk
       join pg_attribute attribute
         on attribute.attrelid = fk.conrelid and attribute.attnum = any(fk.conkey)
       where fk.conrelid = $1::regclass
         and fk.contype = 'f'
         and attribute.attname = $2`,
      [`${table.schema}.${table.name}`, column],
    );
    if (existing.rows.length) continue;
    const target = column === "date_key" ? "dim_date (date_key)" : column === "country_code" ? "dim_country (code)" : "dim_topic (slug)";
    const name = `gk_${column.slice(0, 1)}_${table.name}`.slice(0, 60);
    await db.query(
      `alter table ${relation}
       add constraint ${quoteIdent(name)}
       foreign key (${quoteIdent(column)}) references ${target}
       deferrable initially deferred`,
    ).catch(() => undefined);
    await db.query(`create index if not exists ${quoteIdent(`${name}_idx`.slice(0, 60))} on ${relation} (${quoteIdent(column)})`).catch(() => undefined);
  }
}

async function fillDates(db, table, columns) {
  const relation = quoteTable(table.schema, table.name);
  const dates = DATE_COLUMNS.filter((column) => columns.has(column));
  const years = YEAR_COLUMNS.filter((column) => columns.has(column));
  if (!dates.length && !years.length) return 0;
  const dayExpr = dates.length ? `coalesce(${dates.map((column) => `t.${quoteIdent(column)}::date`).join(", ")})` : "null::date";
  const yearExpr = years.length ? `coalesce(${years.map((column) => `t.${quoteIdent(column)}`).join(", ")})` : "null::int";
  const result = await db.query(
    `update ${relation} as t
     set date_key = chosen.key
     from (
       select t.ctid as row_id,
              case
                when ${dayExpr} is not null then gpi_date_key(${dayExpr})
                when ${yearExpr} between 1 and 2026 then 'Y:' || ${yearExpr}::text
                else null
              end as key
       from ${relation} as t
       where t.date_key is null
     ) as chosen
     where t.ctid = chosen.row_id and chosen.key is not null`,
  );
  return changed(result);
}

async function fillCountries(db, table, columns, rowKey) {
  const relation = quoteTable(table.schema, table.name);
  let generated = 0;
  for (const column of ISO3_COLUMNS.filter((name) => columns.has(name))) {
    const result = await db.query(
      `update ${relation} as t
       set country_code = t.${quoteIdent(column)}
       where t.country_code is null
         and t.${quoteIdent(column)} ~ '^[A-Z]{3}$'
         and exists (select 1 from dim_country country where country.code = t.${quoteIdent(column)})`,
    );
    generated += changed(result);
  }
  if (columns.has("location_id")) {
    const locations = await db.query(`select to_regclass('public.locations') as name`);
    if (!locations.rows[0]?.name) {
      // The PostGIS location table is created by the observation loader, not by a migration.
    } else {
    const result = await db.query(
      `update ${relation} as t
       set country_code = location.iso3
       from locations as location
       where t.country_code is null
         and t.location_id = location.id
         and location.iso3 ~ '^[A-Z]{3}$'
         and exists (select 1 from dim_country country where country.code = location.iso3)`,
    );
    generated += changed(result);
    }
  }
  for (const column of ISO2_COLUMNS.filter((name) => columns.has(name))) {
    const result = await db.query(
      `update ${relation} as t
       set country_code = (
         select min(alias.iso3)
         from country_alias alias
         where upper(alias.alias) = upper(t.${quoteIdent(column)})
           and exists (select 1 from dim_country country where country.code = alias.iso3)
       )
       where t.country_code is null
         and upper(t.${quoteIdent(column)}) ~ '^[A-Z]{2}$'
         and (
           select count(distinct alias.iso3)
           from country_alias alias
           where upper(alias.alias) = upper(t.${quoteIdent(column)})
             and exists (select 1 from dim_country country where country.code = alias.iso3)
         ) = 1`,
    );
    generated += changed(result);
  }
  for (const column of NAME_COLUMNS.filter((name) => columns.has(name))) {
    const result = await db.query(
      `update ${relation} as t
       set country_code = (
         select min(alias.iso3)
         from country_alias alias
         where lower(alias.alias) = lower(t.${quoteIdent(column)})
           and exists (select 1 from dim_country country where country.code = alias.iso3)
       )
       where t.country_code is null
         and t.${quoteIdent(column)} is not null
         and length(btrim(t.${quoteIdent(column)})) > 3
         and (
           select count(distinct alias.iso3)
           from country_alias alias
           where lower(alias.alias) = lower(t.${quoteIdent(column)})
             and exists (select 1 from dim_country country where country.code = alias.iso3)
         ) = 1`,
    );
    generated += changed(result);
  }
  generated += await fillFromPoint(db, table, columns);
  generated += await fillFromMentions(db, table, columns, rowKey);
  generated += await fillFromReportFocus(db, table, columns);
  return generated;
}

async function fillFromReportFocus(db, table, columns) {
  if (!columns.has("report_slug")) return 0;
  const result = await db.query(
    `update ${quoteTable(table.schema, table.name)} as t
     set country_code = report.focus_iso
     from reports as report
     where t.country_code is null
       and t.report_slug = report.slug
       and report.focus_iso ~ '^[A-Z]{3}$'
       and exists (select 1 from dim_country country where country.code = report.focus_iso)`,
  );
  return changed(result);
}

async function fillFromPoint(db, table, columns) {
  const postgis = await db.query(`select exists (select 1 from pg_proc where proname = 'st_contains') as ok`);
  if (!postgis.rows[0]?.ok) return 0;
  const relation = quoteTable(table.schema, table.name);
  let generated = 0;
  if (columns.has("geom")) {
    const result = await db.query(
      `update ${relation} as t
       set country_code = hit.code
       from (
         select t.ctid as row_id, min(country.code) as code, count(distinct country.code) as matches
         from ${relation} as t
         join dim_country country on country.geom is not null and ST_Contains(country.geom, t.geom)
         where t.country_code is null and t.geom is not null
         group by t.ctid
       ) as hit
       where t.ctid = hit.row_id and hit.matches = 1`,
    );
    generated += changed(result);
  }
  const lat = ["latitude", "lat"].find((column) => columns.has(column));
  const lon = ["longitude", "lon", "lng"].find((column) => columns.has(column));
  if (lat && lon) {
    const result = await db.query(
      `update ${relation} as t
       set country_code = hit.code
       from (
         select t.ctid as row_id, min(country.code) as code, count(distinct country.code) as matches
         from ${relation} as t
         join dim_country country
           on country.geom is not null
          and ST_Contains(country.geom, ST_SetSRID(ST_MakePoint(t.${quoteIdent(lon)}, t.${quoteIdent(lat)}), 4326))
         where t.country_code is null and t.${quoteIdent(lat)} is not null and t.${quoteIdent(lon)} is not null
         group by t.ctid
       ) as hit
       where t.ctid = hit.row_id and hit.matches = 1`,
    );
    generated += changed(result);
  }
  return generated;
}

async function fillFromMentions(db, table, columns, rowKey) {
  const texts = TEXT_COLUMNS.filter((column) => columns.has(column));
  if (!texts.length) return 0;
  const pending = await db.query(
    `select count(*)::int as n from ${quoteTable(table.schema, table.name)} where country_code is null`,
  );
  if ((pending.rows[0]?.n ?? 0) === 0 || pending.rows[0].n > 2000) return 0;
  const aliases = await db.query(
    `select alias, iso3
     from country_alias
     where length(alias) >= 4
       and exists (select 1 from dim_country country where country.code = country_alias.iso3)`,
  );
  const patterns = aliases.rows
    .map((row) => ({ iso3: row.iso3, alias: row.alias, re: new RegExp(`(^|[^A-Za-z])${escapeRegExp(row.alias)}([^A-Za-z]|$)`, "i") }))
    .sort((a, b) => b.alias.length - a.alias.length);
  const relation = quoteTable(table.schema, table.name);
  const rows = await db.query(
    `select ${rowKey} as row_key, ctid::text as row_id, ${texts.map((column) => `${quoteIdent(column)}::text`).join(", ")}
     from ${relation} as t
     where country_code is null`,
  );
  const updates = [];
  const ambiguous = [];
  for (const row of rows.rows) {
    const haystack = texts.map((column) => row[column] ?? "").join("\n");
    const found = new Set();
    const used = [];
    for (const pattern of patterns) {
      if (!pattern.re.test(haystack)) continue;
      if (used.some((alias) => alias.toLowerCase().includes(pattern.alias.toLowerCase()))) continue;
      found.add(pattern.iso3);
      used.push(pattern.alias);
    }
    if (found.size === 1) updates.push([row.row_id, [...found][0]]);
    else if (found.size > 1) ambiguous.push(row.row_key);
  }
  if (ambiguous.length) {
    await db.query(
      `insert into key_gaps (table_schema, table_name, row_key, key_name, reason)
       select $1, $2, row_key, 'country_code', 'more than one country is named, so none was chosen'
       from unnest($3::text[]) as row_key
       on conflict (table_schema, table_name, row_key, key_name)
       do update set reason = excluded.reason, recorded_at = now()`,
      [table.schema, table.name, ambiguous],
    );
  }
  if (!updates.length) return 0;
  const result = await db.query(
    `update ${relation} as t
     set country_code = pair.iso3
     from unnest($1::text[], $2::text[]) as pair(row_id, iso3)
     where t.ctid::text = pair.row_id and t.country_code is null
       and exists (select 1 from dim_country country where country.code = pair.iso3)`,
    [updates.map((row) => row[0]), updates.map((row) => row[1])],
  );
  return changed(result);
}

async function fillTopics(db, table, columns) {
  const relation = quoteTable(table.schema, table.name);
  let generated = 0;
  for (const column of ["report_slug", "slug"].filter((name) => columns.has(name))) {
    const result = await db.query(
      `update ${relation} as t
       set topic_slug = t.${quoteIdent(column)}
       where t.topic_slug is null
         and exists (select 1 from dim_topic topic where topic.slug = t.${quoteIdent(column)})`,
    );
    generated += changed(result);
  }
  if (columns.has("report_id")) {
    const result = await db.query(
      `update ${relation} as t
       set topic_slug = report.slug
       from reports as report
       where t.topic_slug is null and t.report_id = report.id`,
    );
    generated += changed(result);
  }
  if (columns.has("topic")) {
    const result = await db.query(
      `update ${relation} as t
       set topic_slug = (
         select min(topic.slug)
         from dim_topic topic
         where lower(topic.slug) = lower(t.topic) or lower(topic.name) = lower(t.topic)
       )
       where t.topic_slug is null
         and t.topic is not null
         and (
           select count(*)
           from dim_topic topic
           where lower(topic.slug) = lower(t.topic) or lower(topic.name) = lower(t.topic)
         ) = 1`,
    );
    generated += changed(result);
  }
  return generated;
}

async function recordGaps(db, table, columns, rowKey) {
  const relation = quoteTable(table.schema, table.name);
  let unresolved = 0;
  const hasDate = DATE_COLUMNS.some((column) => columns.has(column)) || YEAR_COLUMNS.some((column) => columns.has(column));
  const hasCountry = ISO3_COLUMNS.some((column) => columns.has(column))
    || ISO2_COLUMNS.some((column) => columns.has(column))
    || NAME_COLUMNS.some((column) => columns.has(column))
    || columns.has("location_id")
    || columns.has("geom")
    || (columns.has("latitude") && columns.has("longitude"));
  const hasTopic = TOPIC_COLUMNS.some((column) => columns.has(column)) || columns.has("report_id");
  const jobs = [
    hasDate ? ["date_key", "no single date or year on the row maps into dim_date"] : null,
    hasCountry ? ["country_code", "no single country name, ISO code, mention, or point maps into dim_country"] : null,
    hasTopic ? ["topic_slug", "no single slug, report link, or topic title maps into dim_topic"] : null,
  ].filter(Boolean);
  for (const [keyName, reason] of jobs) {
    await db.query(
      `delete from key_gaps gap
       using ${relation} as t
       where gap.table_schema = $1 and gap.table_name = $2 and gap.key_name = $3
         and gap.row_key = ${rowKey}
         and t.${quoteIdent(keyName)} is not null`,
      [table.schema, table.name, keyName],
    );
    const inserted = await db.query(
      `insert into key_gaps (table_schema, table_name, row_key, key_name, reason)
       select $1, $2, ${rowKey}, $3, $4
       from ${relation} as t
       where t.${quoteIdent(keyName)} is null
       on conflict (table_schema, table_name, row_key, key_name) do nothing`,
      [table.schema, table.name, keyName, reason],
    );
    unresolved += changed(inserted);
  }
  return unresolved;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.log("[keys] DATABASE_URL not set — skipping.");
    return;
  }
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const report = await generateKeys(client);
    const unresolved = report.reduce((sum, row) => sum + row.unresolved, 0);
    console.log(`[keys] tables ${report.length} unresolved ${unresolved}`);
    for (const row of report) {
      if (row.generatedDate || row.generatedCountry || row.generatedTopic || row.unresolved) {
        console.log(`[keys] ${row.table} date ${row.generatedDate} country ${row.generatedCountry} topic ${row.generatedTopic} unresolved ${row.unresolved}`);
      }
    }
    console.log("--- keys ---");
    console.log(JSON.stringify({ unresolved, tables: report }));
    console.log("--- end keys ---");
  } finally {
    await client.end();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error("[keys] failed:", error?.message || error);
    process.exit(1);
  });
}
