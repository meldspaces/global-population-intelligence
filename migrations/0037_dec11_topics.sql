-- 11 December 2026 topics, reconciled with the data branch.
-- interest_findings columns are topic, summary, and report_slug.
-- Continuing stories keep their existing slug. New stories are inserted once.
-- Rollback: migrations/rollback/0037_dec11_topics.sql

insert into reports (
  slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of,
  focus_iso, series_codes, analysis, span
)
values
  ('us-population-shrink-update',
   'US population decline',
   'Brookings and AEI project that negative net migration could bring the first annual US population decline on record in 2026.',
   'US population decline', 'other', 'globe', 98, 85, '2026-12-11',
   'USA', array['net_migration','population','fertility_rate']::text[], '[]'::jsonb, 'regular'),
  ('aging-world-dependency',
   'Aging world dependency',
   'The share of people aged 65 and older is rising, and old-age dependency ratios are rising with it.',
   'Aging world dependency', 'other', 'globe', 90, 82, '2026-12-11',
   'ITA', array['old_age_dependency','fertility_rate','median_age']::text[], '[]'::jsonb, 'regular'),
  ('ukraine-war',
   'Ukraine war',
   'The war that began in 2014 is still the topic when later reports cover Ukrainian children moved to Russia.',
   'Ukraine war', 'conflict', 'globe', 96, 80, '2026-12-11',
   'UKR', array['conflict_deaths','refugee_origin','refugee_asylum']::text[], '[]'::jsonb, 'regular'),
  ('congo-ebola-ceasefire',
   'Congo Ebola truce',
   'WHO asked for a six-month humanitarian truce in eastern Congo so responders can reach an Ebola outbreak.',
   'Congo Ebola truce', 'hazard', 'globe', 94, 78, '2026-12-11',
   'COD', array['life_expectancy','population']::text[], '[]'::jsonb, 'regular'),
  ('israel-eisenkot-deadline',
   'Eisenkot government',
   'Gadi Eisenkot was sworn in as prime minister after the deadline to form a government.',
   'Eisenkot government', 'politics', 'landmark', 92, 75, '2026-12-11',
   'ISR', array['population','median_age']::text[], '[]'::jsonb, 'regular'),
  ('world-population-estimate-dec11',
   'World population',
   'Live clocks drawing on UN World Population Prospects placed the world population near 8.33 billion on 11 December 2026.',
   'World population', 'other', 'globe', 88, 70, '2026-12-11',
   'IND', array['population','fertility_rate','life_expectancy']::text[], '[]'::jsonb, 'regular'),
  ('myanmar-conflict',
   'Myanmar conflict',
   'The conflict that escalated in 2021 is still the topic when later reports cover displacement and appeals.',
   'Myanmar conflict', 'conflict', 'globe', 86, 74, '2026-12-11',
   'MMR', array['conflict_deaths','refugee_origin']::text[], '[]'::jsonb, 'regular')
on conflict (slug) do update set
  as_of = greatest(reports.as_of, excluded.as_of),
  priority = greatest(reports.priority, excluded.priority),
  focus_iso = coalesce(reports.focus_iso, excluded.focus_iso),
  series_codes = case
    when reports.series_codes is null or reports.series_codes = '{}' then excluded.series_codes
    else reports.series_codes
  end,
  updated_at = now();

insert into interest_findings (
  observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel
)
values
  ('2026-12-11', 'US population decline', 'other',
   'Brookings and other analyses continue to project that negative net migration of hundreds of thousands could produce a US population decline in 2026, even where births still exceed deaths. Source: GZERO Media, NPR, Brookings.',
   'US population decline net migration Brookings 2026', 98,
   'https://www.npr.org/2026/12/08/nx-s1-6068029/trump-administration-celebrates-us-population-decline',
   'us-population-shrink-update', 'shipped', 'press'),
  ('2026-12-11', 'Ukraine war', 'conflict',
   'A Yale Humanitarian Research Lab report says more than 38,000 Ukrainian children have been moved to Russia or occupied territory since 2022. Source: Global Issues, Yale HRL.',
   'Ukrainian children moved to Russia Yale 2026', 96,
   'https://www.globalissues.org/news/2026/12/11/44828',
   'ukraine-war', 'shipped', 'press'),
  ('2026-12-11', 'Congo Ebola truce', 'hazard',
   'WHO asked the UN Security Council for a six-month humanitarian truce in eastern Congo so responders can reach an Ebola outbreak with more than 12,700 cases. Source: Al Jazeera, WHO.',
   'Congo Ebola truce WHO December 2026', 94,
   'https://www.aljazeera.com/news/2026/12/10/who-calls-for-six-month-truce-to-contain-dr-congo-ebola-outbreak',
   'congo-ebola-ceasefire', 'shipped', 'press'),
  ('2026-12-11', 'Eisenkot government', 'politics',
   'Gadi Eisenkot was sworn in as Israel''s prime minister after a Knesset vote, ending Benjamin Netanyahu''s tenure. Coverage noted debates over demographics. Source: AFP.',
   'Eisenkot sworn in Israel prime minister December 2026', 92,
   'https://www.afp.com/en/eisenkot-ousts-netanyahu-pm-promising-new-chapter-israel',
   'israel-eisenkot-deadline', 'shipped', 'press'),
  ('2026-12-11', 'World population', 'other',
   'Reference clocks drawing on UN World Population Prospects 2024 placed the world population near 8.33 billion on 11 December 2026. Source: nationsgeo.com.',
   'world population 8.33 billion 11 December 2026', 88,
   'https://nationsgeo.com/population/',
   'world-population-estimate-dec11', 'shipped', 'press'),
  ('2026-12-11', 'Myanmar conflict', 'conflict',
   'The UN continued a humanitarian appeal for Myanmar, where more than 4 million people are internally displaced. Source: UN News.',
   'Myanmar displacement humanitarian appeal December 2026', 86,
   'https://www.manilatimes.net/2026/12/10/world/un-news/world-news-in-brief-2-billion-appeal-for-myanmar-blue-nile-displacement-doubles-in-sudan-pregnant-women-at-risk-in-yemen/2487355',
   'myanmar-conflict', 'shipped', 'press'),
  ('2026-12-11', 'Aging world dependency', 'other',
   'The PRB 2026 World Population Data Sheet continues to note the rising share of people aged 65 and older and the old-age dependency ratio. Source: Population Reference Bureau.',
   'old-age dependency PRB 2026', 84,
   'https://www.prb.org/resource/key-findings-for-reporters-2026-world-population-data-sheet/',
   'aging-world-dependency', 'shipped', 'press')
on conflict (observed_on, report_slug) do update set
  summary = excluded.summary,
  search_query = excluded.search_query,
  priority = excluded.priority,
  source_url = excluded.source_url,
  pipeline_status = excluded.pipeline_status,
  channel = excluded.channel;

insert into topic_context (
  observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso
)
values
  ('2026-12-11', 'us-population-shrink-update', 'United States', 'Net migration', false, 'net_migration',
   'https://www.brookings.edu/articles/macroeconomic-implications-of-immigration-flows-2025-2028-december-2026-update/',
   'Brookings projection of negative net migration. The published net-migration series stays as stored. Source: Brookings.', 'USA'),
  ('2026-12-11', 'ukraine-war', 'Ukraine', 'Displaced children', false, 'refugee_origin',
   'https://www.globalissues.org/news/2026/12/11/44828',
   'Yale HRL count of children moved to Russia. The conflict-death and refugee series stay as published. Source: Yale HRL.', 'UKR'),
  ('2026-12-11', 'congo-ebola-ceasefire', 'Congo', 'Ebola outbreak', false, 'life_expectancy',
   'https://www.aljazeera.com/news/2026/12/10/who-calls-for-six-month-truce-to-contain-dr-congo-ebola-outbreak',
   'WHO case count for this outbreak. Life expectancy stays the published series. Source: WHO.', 'COD'),
  ('2026-12-11', 'israel-eisenkot-deadline', 'Israel', 'New government', false, 'population',
   'https://www.afp.com/en/eisenkot-ousts-netanyahu-pm-promising-new-chapter-israel',
   'Knesset vote seating a new prime minister. Population stays the published series. Source: AFP.', 'ISR'),
  ('2026-12-11', 'world-population-estimate-dec11', 'World', 'Population', true, 'population',
   'https://population.un.org/wpp/',
   'Clocks drawing on UN World Population Prospects. The population series is the published table. Source: United Nations.', 'IND'),
  ('2026-12-11', 'myanmar-conflict', 'Myanmar', 'Displacement', false, 'refugee_origin',
   'https://www.manilatimes.net/2026/12/10/world/un-news/world-news-in-brief-2-billion-appeal-for-myanmar-blue-nile-displacement-doubles-in-sudan-pregnant-women-at-risk-in-yemen/2487355',
   'UN appeal citing people internally displaced. Refugee and conflict series stay as published. Source: UN News.', 'MMR'),
  ('2026-12-11', 'aging-world-dependency', 'Italy', 'Old-age dependency', true, 'old_age_dependency',
   'https://www.prb.org/resource/key-findings-for-reporters-2026-world-population-data-sheet/',
   'PRB notes the rising old-age dependency ratio. The dependency series is the published table. Source: PRB.', 'ITA')
on conflict (observed_on, report_slug) do update set
  label = excluded.label,
  value_text = excluded.value_text,
  aligned = excluded.aligned,
  series_code = excluded.series_code,
  source_url = excluded.source_url,
  note = excluded.note,
  focus_iso = excluded.focus_iso;

insert into report_links (
  report_id, kind, title, url, published_on, excerpt, summary, relevance, relevance_reason
)
select r.id, 'article', v.title, v.url, v.published_on::date, v.excerpt, v.excerpt, 80,
       'Published article cited for this topic.'
from reports r
join (
  values
    ('us-population-shrink-update', 'US population decline',
     'https://www.npr.org/2026/12/08/nx-s1-6068029/trump-administration-celebrates-us-population-decline',
     '2026-12-08',
     'NPR reported Brookings projections that negative net migration could shrink the US population in 2026.'),
    ('ukraine-war', 'Ukraine children displaced',
     'https://www.globalissues.org/news/2026/12/11/44828',
     '2026-12-11',
     'Global Issues reported a Yale count of Ukrainian children moved to Russia or occupied territory.'),
    ('congo-ebola-ceasefire', 'Congo Ebola truce',
     'https://www.aljazeera.com/news/2026/12/10/who-calls-for-six-month-truce-to-contain-dr-congo-ebola-outbreak',
     '2026-12-11',
     'Al Jazeera reported the WHO request for a truce so responders can reach the Ebola outbreak.'),
    ('israel-eisenkot-deadline', 'Eisenkot government',
     'https://www.afp.com/en/eisenkot-ousts-netanyahu-pm-promising-new-chapter-israel',
     '2026-12-11',
     'AFP reported Gadi Eisenkot sworn in as prime minister after a Knesset vote.'),
    ('world-population-estimate-dec11', 'World population',
     'https://nationsgeo.com/population/',
     '2026-12-11',
     'A live clock drawing on UN World Population Prospects placed the world population near 8.33 billion.'),
    ('myanmar-conflict', 'Myanmar displacement',
     'https://www.manilatimes.net/2026/12/10/world/un-news/world-news-in-brief-2-billion-appeal-for-myanmar-blue-nile-displacement-doubles-in-sudan-pregnant-women-at-risk-in-yemen/2487355',
     '2026-12-10',
     'UN News reported the humanitarian appeal and the count of people internally displaced in Myanmar.'),
    ('aging-world-dependency', 'Aging world dependency',
     'https://www.prb.org/resource/key-findings-for-reporters-2026-world-population-data-sheet/',
     '2026-08-01',
     'The PRB data sheet notes the rising share of people aged 65 and older and old-age dependency.')
) as v(slug, title, url, published_on, excerpt)
  on r.slug = v.slug
on conflict (report_id, url) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  summary = excluded.summary,
  published_on = excluded.published_on;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values
  ('2026-12-11', 'US population decline', 'net_migration', 'Brookings',
   'https://www.brookings.edu/articles/macroeconomic-implications-of-immigration-flows-2025-2028-december-2026-update/',
   'rejected',
   'A projection of 2026 net migration. The published series already on file is not overwritten.'),
  ('2026-12-11', 'World population', 'population', 'UN World Population Prospects',
   'https://population.un.org/wpp/',
   'rejected',
   'The population series already stores the published UN years. No new country-year was appended from a live clock.'),
  ('2026-12-11', 'International migrant stock', 'migrant_stock_share', 'UN DESA via Our World in Data',
   'https://ourworldindata.org/grapher/migrant-stock-share',
   'added',
   'Share of the population born in another country, published years 1990-2024. Loaded as migrant_stock_share.')
on conflict (observed_on, topic, source_url) do update set
  decision = excluded.decision,
  reason = excluded.reason,
  series_code = excluded.series_code;

insert into topic_redirects (old_slug, new_slug)
values
  ('ukraine-battle-deaths', 'ukraine-war'),
  ('ukraine-children-displacement', 'ukraine-war'),
  ('ukraine-diaspora-growth', 'ukraine-war'),
  ('myanmar-humanitarian-appeal', 'myanmar-conflict'),
  ('myanmar-tps-fears', 'myanmar-conflict'),
  ('sudan-blue-nile-displacement', 'sudan-conflict'),
  ('israel-eisenkot-government', 'israel-eisenkot-deadline'),
  ('israel-new-government', 'israel-eisenkot-deadline'),
  ('us-population-decline', 'us-population-shrink-update'),
  ('global-population-growth', 'world-population-estimate-dec11')
on conflict (old_slug) do update set new_slug = excluded.new_slug;

update dim_topic
set history_start = 2014
where slug = 'ukraine-war' and history_start is null;

update dim_topic
set history_start = 2021
where slug = 'myanmar-conflict' and history_start is null;

update dim_topic as topic
set first_seen = span.first_day,
    last_seen = span.last_day
from (
  select report_slug as slug, min(observed_on) as first_day, max(observed_on) as last_day
  from interest_findings
  where report_slug in (
    'us-population-shrink-update',
    'aging-world-dependency',
    'ukraine-war',
    'congo-ebola-ceasefire',
    'israel-eisenkot-deadline',
    'world-population-estimate-dec11',
    'myanmar-conflict'
  )
  group by report_slug
) as span
where topic.slug = span.slug;

insert into run_reports (observed_on, sources_added, changes, bugfixes, gaps)
values (
  '2026-12-11',
  'International migrant stock share, UN DESA via Our World in Data, years 1990-2024.',
  'December 11 topics use existing slugs for continuing stories and the data-branch slugs for new ones.',
  'Migration 0037 was writing interest_findings.country, which is not a column. Findings now use topic, summary, and report_slug.',
  '2026 temperature, some refugee cells, and city boundaries stay empty. Headline incident counts are not copied into annual series.'
)
on conflict (observed_on) do update set
  sources_added = excluded.sources_added,
  changes = excluded.changes,
  bugfixes = excluded.bugfixes,
  gaps = excluded.gaps;
