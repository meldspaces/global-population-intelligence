#!/usr/bin/env node
/**
 * Predictable warehouse upkeep. Runs when the server starts, after migrations.
 * It only fills a missing snapshot for a day and a series already on file.
 * It does not search the news, add a topic, or change a page.
 * Population intelligence does that work.
 */
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.log("[maintain] DATABASE_URL not set — skipping.");
  process.exit(0);
}

const sql = `
insert into country_trends (series_code, iso3, latest_year, latest_value, prior_year, prior_value, delta, observed_on)
select c.series_code, c.iso3, c.latest_year, c.latest_value, c.prior_year, c.prior_value, c.delta, t.observed_on
from topic_context t
join lateral (
  select distinct on (series_code)
    series_code, iso3, latest_year, latest_value, prior_year, prior_value, delta
  from country_trends
  where iso3 = t.focus_iso
    and observed_on <= t.observed_on
  order by series_code, observed_on desc
) c on true
where t.focus_iso is not null
on conflict (series_code, iso3, observed_on) do nothing
`;

const client = new pg.Client({ connectionString: databaseUrl });
await client.connect();
try {
  const result = await client.query(sql);
  console.log(`[maintain] snapshots added: ${result.rowCount ?? 0}`);
} finally {
  await client.end();
}
