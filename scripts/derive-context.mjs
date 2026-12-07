#!/usr/bin/env node
/** Store rank, bias mix, and lexicon sentiment. Upserts only. Does not delete rows. */
import pg from "pg";
import { sentimentScores } from "./lexicon.mjs";
import { coverageSplit, domainFromUrl, leaningForDomain, BIAS_METHOD } from "./outlet-bias.mjs";
import { assignRanks, rankScore } from "./rank-formula.mjs";

function isoDay(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  const match = String(value ?? "").match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : String(value ?? "").slice(0, 10);
}

if (!process.env.DATABASE_URL) {
  console.log("[derive] DATABASE_URL not set — skipping.");
  process.exit(0);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const reports = await client.query(`
    select r.slug,
           coalesce(f.observed_on, r.as_of) as observed_on,
           coalesce(i.score, 0) as interest,
           coalesce(f.summary, r.dek, '') as summary,
           (current_date - coalesce(f.observed_on, r.as_of)) as days_since
    from reports r
    left join lateral (
      select observed_on, summary from interest_findings
      where report_slug = r.slug
      order by observed_on desc, priority desc
      limit 1
    ) f on true
    left join topic_interest i on i.report_slug = r.slug and i.observed_on = f.observed_on
  `);
  const coverage = await client.query(`
    select r.slug, count(l.id)::int as n
    from reports r
    left join report_links l on l.report_id = r.id and l.relevance >= 60
      and coalesce(l.link_status, 'live') <> 'dead'
    group by r.slug
  `);
  const coverageBySlug = new Map(coverage.rows.map((row) => [row.slug, row.n]));
  const ranked = assignRanks(
    reports.rows.map((row) => ({
      slug: row.slug,
      observedOn: isoDay(row.observed_on),
      interest: Number(row.interest) || 0,
      coverageCount: coverageBySlug.get(row.slug) ?? 0,
      daysSince: Number(row.days_since) || 0,
      summary: row.summary,
      rankScore: rankScore({
        interest: Number(row.interest) || 0,
        coverageCount: coverageBySlug.get(row.slug) ?? 0,
        daysSince: Number(row.days_since) || 0,
      }),
    })),
  );

  for (const row of ranked) {
    await client.query(
      `insert into topic_interest
         (observed_on, report_slug, score, rank_score, coverage_count, recency, rank_index)
       values ($1::date, $2, $3, $4, $5, $6, $7)
       on conflict (observed_on, report_slug) do update set
         rank_score = excluded.rank_score,
         coverage_count = excluded.coverage_count,
         recency = excluded.recency,
         rank_index = excluded.rank_index,
         score = case when topic_interest.score = 0 then excluded.score else topic_interest.score end`,
      [
        row.observedOn,
        row.slug,
        row.interest,
        row.rankScore,
        row.coverageCount,
        Math.round(1000 * Math.exp(-row.daysSince / 14)) / 10,
        row.rankIndex,
      ],
    );
    const text = await client.query(
      `select coalesce(string_agg(excerpt, ' '), '') as excerpt
       from report_links l
       join reports r on r.id = l.report_id
       where r.slug = $1 and l.relevance >= 60`,
      [row.slug],
    );
    const emotions = sentimentScores(`${row.summary} ${text.rows[0]?.excerpt ?? ""}`);
    for (const emotion of emotions) {
      await client.query(
        `insert into topic_sentiment (observed_on, report_slug, emotion, score, method)
         values ($1::date, $2, $3, $4, 'lexicon-v1')
         on conflict (observed_on, report_slug, emotion) do update set score = excluded.score`,
        [row.observedOn, row.slug, emotion.emotion, emotion.score],
      );
    }
  }

  const marks = await client.query(`
    select r.slug, coalesce(f.observed_on, r.as_of) as observed_on, l.url
    from reports r
    left join lateral (
      select observed_on from interest_findings
      where report_slug = r.slug
      order by observed_on desc limit 1
    ) f on true
    left join report_links l on l.report_id = r.id
      and l.relevance >= 60
      and l.kind not in ('social', 'data')
      and coalesce(l.link_status, 'live') <> 'dead'
  `);
  const grouped = new Map();
  for (const row of marks.rows) {
    const key = `${row.slug}|${isoDay(row.observed_on)}`;
    const list = grouped.get(key) ?? [];
    if (row.url) {
      const domain = domainFromUrl(row.url);
      list.push({ domain, leaning: leaningForDomain(domain) });
    }
    grouped.set(key, list);
  }
  for (const [key, list] of grouped) {
    const [slug, observedOn] = key.split("|");
    const shares = coverageSplit(list);
    await client.query(
      `insert into topic_bias_mix
         (observed_on, report_slug, left_share, center_share, right_share, unrated_share, rated_count,
          split, method, story_count, outlet_count)
       values ($1::date, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11)
       on conflict (observed_on, report_slug) do update set
         left_share = excluded.left_share,
         center_share = excluded.center_share,
         right_share = excluded.right_share,
         unrated_share = excluded.unrated_share,
         rated_count = excluded.rated_count,
         split = excluded.split,
         method = excluded.method,
         story_count = excluded.story_count,
         outlet_count = excluded.outlet_count`,
      [
        observedOn,
        slug,
        shares.left,
        shares.center,
        shares.right,
        shares.stories ? shares.unrated : 100,
        shares.stories - Math.round((shares.unrated / 100) * shares.stories),
        JSON.stringify({ story: shares.story, outlet: shares.outlet }),
        BIAS_METHOD,
        shares.stories,
        shares.outlets,
      ],
    );
  }
  console.log(`[derive] ranked ${ranked.length}, bias rows ${grouped.size}`);
} finally {
  await client.end();
}
