#!/usr/bin/env node
/**
 * Point fragment slugs at an event slug, demote minor rows, and remove the template parse.
 * Does not delete a real topic. Reads data/topic-cleanup.json when DATABASE_URL is set.
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export async function applyTopicCleanup(client, cleanup) {
  let redirects = 0;
  let demoted = 0;
  let removed = 0;
  for (const row of cleanup.redirects ?? []) {
    if (!row?.from || !row?.to || row.from === row.to) continue;
    const titled = row.to.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
    const title = titled.length >= 12 ? titled : `${titled} report`;
    await client.query(
      `insert into reports
         (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, series_codes, analysis, span)
       values ($1, $2, $3, $4, 'other', 'globe', 80, 60, current_date, '{}', '[]'::jsonb, 'regular')
       on conflict (slug) do nothing`,
      [row.to, title, "Published reports of this event.", title.slice(0, 48)],
    );
    await client.query(
      `insert into topic_redirects (old_slug, new_slug)
       values ($1, $2)
       on conflict (old_slug) do update set new_slug = excluded.new_slug, recorded_at = now()`,
      [row.from, row.to],
    );
    await client.query(
      `delete from report_links
       where report_id = (select id from reports where slug = $1)
         and url in (
           select url from report_links
           where report_id = (select id from reports where slug = $2)
         )`,
      [row.from, row.to],
    );
    await client.query(
      `update report_links
       set report_id = (select id from reports where slug = $2)
       where report_id = (select id from reports where slug = $1)
         and exists (select 1 from reports where slug = $2)`,
      [row.from, row.to],
    );
    await client.query(
      `delete from interest_findings
       where report_slug = $1
         and exists (
           select 1 from interest_findings kept
           where kept.report_slug = $2
             and kept.observed_on = interest_findings.observed_on
         )`,
      [row.from, row.to],
    );
    await client.query(
      `update interest_findings
       set report_slug = $2, priority = least(priority, 8)
       where report_slug = $1
         and exists (select 1 from reports where slug = $2)`,
      [row.from, row.to],
    );
    await client.query(
      `update reports set span = 'redirect', priority = 1
       where slug = $1 and slug <> $2
         and exists (select 1 from reports where slug = $2)`,
      [row.from, row.to],
    );
    redirects += 1;
  }
  for (const slug of cleanup.demote ?? []) {
    const result = await client.query(
      `update reports set span = 'minor', priority = 8 where slug = $1 and span is distinct from 'redirect'`,
      [slug],
    );
    await client.query(`update interest_findings set priority = 8 where report_slug = $1`, [slug]);
    demoted += result.rowCount ?? 0;
  }
  for (const slug of cleanup.remove ?? []) {
    await client.query(`delete from report_links where report_id = (select id from reports where slug = $1)`, [slug]);
    await client.query(`delete from report_people where report_id = (select id from reports where slug = $1)`, [slug]);
    for (const table of ["interest_findings", "topic_interest", "topic_briefs", "topic_bias_mix", "topic_sentiment", "topic_trends", "topic_context", "story_snapshots", "place_sources"]) {
      await client.query(`delete from ${table} where report_slug = $1`, [slug]);
    }
    await client.query(`delete from topic_redirects where old_slug = $1 or new_slug = $1`, [slug]);
    await client.query(
      `update dim_topic set report_id = null where report_id = (select id from reports where slug = $1)`,
      [slug],
    );
    const result = await client.query(`delete from reports where slug = $1`, [slug]);
    removed += result.rowCount ?? 0;
  }
  return { redirects, demoted, removed };
}

if (process.argv[1] && process.argv[1].endsWith("apply-topic-cleanup.mjs")) {
  if (!process.env.DATABASE_URL) {
    console.log("[topics] DATABASE_URL not set — skipping.");
    process.exit(0);
  }
  const cleanup = JSON.parse(await readFile(join(root, "data", "topic-cleanup.json"), "utf8"));
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const result = await applyTopicCleanup(client, cleanup);
    console.log(`[topics] redirects ${result.redirects} demoted ${result.demoted} removed ${result.removed}`);
  } finally {
    await client.end();
  }
}
