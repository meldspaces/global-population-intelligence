// @ts-nocheck
/**
 * A topic is one story across days. These rows are the continuing topics.
 * historyStart is a published year for the annual series, not a guessed day.
 * Ukraine's armed conflict is dated from 2014, which is why that slider starts there.
 */

export const CONTINUING = [
  { slug: "ukraine-war", title: "Ukraine war", historyStart: 2014, test: /ukrain/i, countries: ["UKR"], series: ["conflict_deaths", "refugee_origin", "refugee_asylum"] },
  { slug: "gaza-conflict", title: "Gaza conflict", historyStart: 2023, test: /gaza|palestin|rafah/i, countries: ["PSE"], series: ["conflict_deaths", "refugee_origin", "refugee_asylum"] },
  { slug: "sudan-conflict", title: "Sudan conflict", historyStart: 2023, test: /(?<!south[-\s])\bsudan\b/i, countries: ["SDN"], series: ["conflict_deaths", "refugee_origin"] },
  { slug: "yemen-conflict", title: "Yemen conflict", historyStart: 2015, test: /yemen|houthi/i, countries: ["YEM"], series: ["conflict_deaths", "refugee_asylum"] },
  { slug: "myanmar-conflict", title: "Myanmar conflict", historyStart: 2021, test: /myanmar/i, countries: ["MMR"], series: ["conflict_deaths"] },
  { slug: "bogor-mine-flood", title: "Bogor mine flood", historyStart: null, test: /bogor/i, countries: ["IDN"], series: ["disaster_deaths"] },
  { slug: "world-population-estimate-dec11", title: "World population", historyStart: null, test: /world-population-estimate|world population estimate|global population estimate/i, countries: [], series: ["population"] },
];

export function canonicalTopic(slug, redirects = {}) {
  let current = String(slug ?? "");
  for (let hop = 0; hop < 5; hop += 1) {
    const stored = redirects?.[current];
    const family = continuingFor(`${current} ${current.replace(/-/g, " ")}`);
    const next = stored || (family && family.slug !== current ? family.slug : "");
    if (!next || next === current) break;
    current = next;
  }
  return current;
}

export function continuingFor(text) {
  const source = String(text ?? "");
  return CONTINUING.find((topic) => topic.test.test(source)) ?? null;
}

export function continuityRedirects(slugs) {
  const redirects = [];
  for (const slug of slugs ?? []) {
    const topic = continuingFor(`${slug} ${String(slug).replace(/-/g, " ")}`);
    if (topic && topic.slug !== slug) redirects.push({ from: slug, to: topic.slug });
  }
  return redirects;
}

export async function ensureContinuingTopics(client) {
  for (const topic of CONTINUING) {
    await client.query(
      `insert into reports
         (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, series_codes, analysis, span, focus_iso)
       values ($1, $2, $3, $2, 'conflict', 'globe', 90, 70, current_date, $4, '[]'::jsonb, 'regular', $5)
       on conflict (slug) do nothing`,
      [topic.slug, topic.title, `${topic.title} is one topic across the days it is reported.`, topic.series, topic.countries[0] ?? null],
    );
    await client.query(
      `update reports
       set title = $2, tab_label = $2, focus_iso = coalesce(focus_iso, $3),
           series_codes = case when series_codes is null or series_codes = '{}' then $4 else series_codes end
       where slug = $1 and coalesce(span, 'regular') <> 'redirect'`,
      [topic.slug, topic.title, topic.countries[0] ?? null, topic.series],
    );
    if (topic.historyStart) {
      await client.query(
        `update dim_topic set history_start = $2 where slug = $1 and history_start is null`,
        [topic.slug, topic.historyStart],
      );
    }
  }
  const existing = await client.query(`select slug from reports`);
  return continuityRedirects(existing.rows.map((row) => row.slug));
}

export async function refreshTopicSpan(client) {
  await client.query(
    `update dim_topic as topic
     set first_seen = span.first_day, last_seen = span.last_day
     from (
       select report_slug as slug, min(observed_on) as first_day, max(observed_on) as last_day
       from interest_findings
       where report_slug is not null
       group by report_slug
     ) as span
     where topic.slug = span.slug`,
  );
}
