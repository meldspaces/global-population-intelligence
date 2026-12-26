#!/usr/bin/env node
/**
 * Daily warehouse check. Runs on the production database when the server starts.
 * Fills a snapshot only when the published series already has that country.
 * Makes the map country and the chart series agree with the day's story.
 * Leaves an empty cell empty. Does not delete a row.
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { mergeAddedSeries } from "./merge-series.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const warehouse = JSON.parse(await readFile(join(root, "src/lib/gpi/warehouse.json"), "utf8"));
const drugs = JSON.parse(await readFile(join(root, "src/lib/gpi/drugs.json"), "utf8"));
const urban = JSON.parse(await readFile(join(root, "src/lib/gpi/urban.json"), "utf8"));
const demographics = JSON.parse(await readFile(join(root, "src/lib/gpi/demographics.json"), "utf8"));
const migrantStock = JSON.parse(await readFile(join(root, "src/lib/gpi/migrant-stock.json"), "utf8"));
const idp = JSON.parse(await readFile(join(root, "src/lib/gpi/idp.json"), "utf8"));
const additions = JSON.parse(await readFile(join(root, "src/lib/gpi/published-additions.json"), "utf8"));
warehouse.indicators = [...warehouse.indicators, ...drugs.indicators, ...urban.indicators, ...demographics.indicators, ...migrantStock.indicators, ...idp.indicators, ...(additions.indicators ?? [])];
warehouse.series = mergeAddedSeries(
  { ...warehouse.series, ...drugs.series, ...urban.series, ...demographics.series, ...migrantStock.series, ...idp.series },
  additions.series,
);
const indicators = new Map(warehouse.indicators.map((item) => [item.code, item]));
const countries = new Set(warehouse.countries.map((item) => item.iso3));

let corrupt = 0;
const coverage = [];
for (const [code, byCountry] of Object.entries(warehouse.series)) {
  if (!indicators.has(code)) {
    console.log(`CONFLICT extra series ${code}`);
    corrupt += 1;
  }
  let points = 0;
  let minYear = Infinity;
  let maxYear = -Infinity;
  for (const [iso, rows] of Object.entries(byCountry)) {
    const seen = new Set();
    for (const [year, value] of rows) {
      points += 1;
      if (seen.has(year) || typeof value !== "number" || Number.isNaN(value)) {
        console.log(`CONFLICT bad cell ${code} ${iso} ${year}`);
        corrupt += 1;
      }
      seen.add(year);
      if (year < minYear) minYear = year;
      if (year > maxYear) maxYear = year;
    }
  }
  let latestCountries = 0;
  if (Number.isFinite(maxYear)) {
    for (const rows of Object.values(byCountry)) {
      if (rows.some((row) => row[0] === maxYear)) latestCountries += 1;
    }
  }
  coverage.push({
    code,
    points,
    countries: Object.keys(byCountry).length,
    minYear: Number.isFinite(minYear) ? minYear : 0,
    maxYear: Number.isFinite(maxYear) ? maxYear : 0,
    latestCountries,
  });
}
console.log(
  `[integrity] file ${coverage.length} series, ${coverage.reduce((sum, item) => sum + item.points, 0)} cells, corrupt ${corrupt}`,
);

if (!process.env.DATABASE_URL) {
  console.log("[integrity] database skipped");
  process.exit(0);
}

const day = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());

function pair(points) {
  const sorted = [...points].sort((a, b) => a[0] - b[0]);
  const latest = sorted.at(-1);
  const prior = sorted.length > 1 ? sorted.at(-2) : null;
  return {
    latestYear: latest[0],
    latestValue: latest[1],
    priorYear: prior?.[0] ?? null,
    priorValue: prior?.[1] ?? null,
    delta: prior ? latest[1] - prior[1] : null,
  };
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const status = await client.query(`
    select
      (select count(*)::int from reports) as reports,
      (select count(distinct observed_on)::int from topic_context) as days,
      (select count(*)::int from country_trends) as snapshots,
      (select count(*)::int from series_gaps) as gaps
  `);
  const counts = status.rows[0];
  console.log(
    `[integrity] warehouse reports ${counts.reports}, days ${counts.days}, snapshots ${counts.snapshots}, gaps ${counts.gaps}`,
  );

  const focusFilled = await client.query(`
    update topic_context as context
    set focus_iso = report.focus_iso
    from reports as report
    where context.report_slug = report.slug
      and context.focus_iso is null
      and report.focus_iso is not null
  `);

  const mapAligned = await client.query(`
    update reports as report
    set focus_iso = latest.focus_iso, updated_at = now()
    from (
      select distinct on (report_slug) report_slug, focus_iso
      from topic_context
      where focus_iso ~ '^[A-Z]{3}$'
      order by report_slug, observed_on desc
    ) as latest
    where report.slug = latest.report_slug
      and report.focus_iso is distinct from latest.focus_iso
  `);

  const stories = await client.query(`
    select context.observed_on::text as day, context.report_slug, context.aligned,
           context.series_code, context.focus_iso, report.series_codes
    from topic_context as context
    join reports as report on report.slug = context.report_slug
  `);

  const added = new Set();
  let chartFixed = 0;
  let unaligned = 0;
  let snapshots = 0;
  let gaps = 0;
  for (const story of stories.rows) {
    const codes = [...(story.series_codes ?? [])];
    const series = story.series_code;
    const iso = story.focus_iso;
    if (iso && !countries.has(iso)) console.log(`CONFLICT unknown country ${story.report_slug} ${story.day} ${iso}`);
    if (series && !indicators.has(series)) console.log(`CONFLICT unknown series ${story.report_slug} ${story.day} ${series}`);

    const known = series && indicators.has(series);
    if (story.aligned && (!known || !codes.includes(series))) {
      if (known && codes.length < 3 && !added.has(story.report_slug)) {
        const updated = await client.query(
          `update reports set series_codes = series_codes || $1::text[], updated_at = now()
           where slug = $2 and not ($3 = any(series_codes))`,
          [[series], story.report_slug, series],
        );
        if (updated.rowCount) {
          chartFixed += 1;
          added.add(story.report_slug);
          codes.push(series);
        }
      }
      if (!codes.includes(series)) {
        await client.query(
          `update topic_context set aligned = false where observed_on = $1::date and report_slug = $2 and aligned`,
          [story.day, story.report_slug],
        );
        unaligned += 1;
        console.log(`CONFLICT analysis marked aligned but the chart has no such series ${story.report_slug} ${story.day}`);
      }
    }

    if (!iso || !countries.has(iso)) continue;
    const chart = [...new Set(codes.filter((code) => indicators.has(code)))].slice(0, 3);
    for (const code of chart) {
      const points = warehouse.series[code]?.[iso];
      if (!points?.length) {
        const logged = await client.query(
          `insert into series_gaps (observed_on, series_code, iso3, status, note)
           values ($1::date, $2, $3, 'empty', 'No published row for this country. Not estimated.')
           on conflict (observed_on, series_code, iso3, status) do nothing`,
          [story.day, code, iso],
        );
        gaps += logged.rowCount ?? 0;
        continue;
      }
      const cell = pair(points);
      const inserted = await client.query(
        `insert into country_trends
           (series_code, iso3, latest_year, latest_value, prior_year, prior_value, delta, observed_on)
         values ($1, $2, $3, $4, $5, $6, $7, $8::date)
         on conflict (series_code, iso3, observed_on) do nothing`,
        [code, iso, cell.latestYear, cell.latestValue, cell.priorYear, cell.priorValue, cell.delta, story.day],
      );
      snapshots += inserted.rowCount ?? 0;
    }
  }

  for (const item of coverage) {
    const source = indicators.get(item.code);
    if (!source) continue;
    await client.query(
      `insert into series_index
         (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
       values ($1::date, $2, $3, $4, $5, $6, $7, $8, '')
       on conflict (observed_on, series_code) do update set
         min_year = excluded.min_year,
         max_year = excluded.max_year,
         countries = excluded.countries,
         points = excluded.points,
         latest_countries = excluded.latest_countries,
         source_url = excluded.source_url,
         quality_note = ''`,
      [day, item.code, item.minYear, item.maxYear, item.countries, item.points, item.latestCountries, source.sourceUrl],
    );
  }

  console.log(
    `[integrity] fixed map ${mapAligned.rowCount ?? 0}, story country ${focusFilled.rowCount ?? 0}, chart ${chartFixed}, unaligned ${unaligned}, snapshots ${snapshots}, gaps logged ${gaps}`,
  );
} finally {
  await client.end();
}
