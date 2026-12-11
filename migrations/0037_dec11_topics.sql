-- 11 December 2026 topics from the day's press and posts.
-- Incident counts not imported. No new country-year series this pass for the lead.

insert into reports (
  slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of,
  focus_iso, series_codes, analysis, span
)
values
  ('us-population-decline',
   'US faces first population decline in over a century.',
   'Brookings analysis attributes projected 2026 drop to negative net migration under immigration policies, with low fertility.',
   'United States', 'other', 'globe', 98, 85, '2026-12-11',
   'USA', '{}', '[]'::jsonb, 'regular'),
  ('aging-world-dependency',
   'Aging accelerates as fertility stays below replacement.',
   'About two-thirds of humanity lives where fertility is too low to replace each generation. Old-age dependency ratios are rising fast.',
   'Aging', 'other', 'globe', 96, 82, '2026-12-11',
   'ITA', '{}', '[]'::jsonb, 'regular'),
  ('musk-fertility-warning',
   'Musk repeats warning that humanity is disappearing.',
   'On X he shared a map of rapid fertility declines. Global TFR remains below replacement in most regions.',
   'World', 'other', 'globe', 94, 80, '2026-12-11',
   'USA', '{}', '[]'::jsonb, 'regular'),
  ('el-nino-record-heat',
   'Record November heat hit over one billion people.',
   'El Niño drove hottest November on record for many in Africa and Latin America. Drought and flooding follow.',
   'Climate', 'hazard', 'globe', 92, 78, '2026-12-11',
   'BOL', '{}', '[]'::jsonb, 'regular'),
  ('israel-new-government',
   'Eisenkot forms government after Netanyahu loses power.',
   'A fragile minority government takes over amid ongoing regional tensions.',
   'Israel', 'politics', 'landmark', 90, 75, '2026-12-11',
   'ISR', '{}', '[]'::jsonb, 'regular'),
  ('global-population-growth',
   'World population reaches about 8.33 billion.',
   'UN projections show continued growth of roughly 69 million this year despite falling fertility rates.',
   'World', 'other', 'globe', 88, 70, '2026-12-11',
   'IND', '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set
  title = excluded.title,
  dek = excluded.dek,
  tab_label = excluded.tab_label,
  priority = excluded.priority,
  as_of = excluded.as_of,
  focus_iso = excluded.focus_iso,
  updated_at = now();

insert into interest_findings (
  observed_on, report_slug, country, rank, posts, engagements, label, fact_check, trend_note
)
values
  ('2026-12-11', 'us-population-decline', 'United States', 1, 3, 2500,
   'Continuation from earlier December coverage.',
   'Brookings and AEI continue to project net migration negative enough to produce a population decline in 2026. Figures not imported into warehouse.'),
  ('2026-12-11', 'aging-world-dependency', 'Italy', 2, 2, 1800,
   'Ongoing coverage of global aging.',
   'Time and other outlets note rising old-age dependency. Projections not written as cells.'),
  ('2026-12-11', 'musk-fertility-warning', 'United States', 3, 5, 31000,
   'Musk post on X drawing high engagement.',
   'Post and replies discuss fertility map. No new statistical table released.'),
  ('2026-12-11', 'el-nino-record-heat', 'Bolivia', 4, 2, 900,
   'Climate analysis on population exposure.',
   'AFP analysis of Copernicus data. Temperature series already on file; 2026 not yet published.'),
  ('2026-12-11', 'israel-new-government', 'Israel', 5, 4, 1200,
   'Political transition coverage.',
   'News of Eisenkot replacing Netanyahu. No demographic count imported.'),
  ('2026-12-11', 'global-population-growth', 'India', 6, 1, 400,
   'Live counters and UN mid-year estimates.',
   'Population series already stored through 2026 projection. No new year appended.')
on conflict (observed_on, report_slug) do update set
  label = excluded.label,
  fact_check = excluded.fact_check,
  trend_note = excluded.trend_note;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values
  ('2026-12-11', 'US population decline', null, 'NPR / Brookings',
   'https://www.npr.org/2026/12/08/nx-s1-6068029/trump-administration-celebrates-us-population-decline',
   'rejected',
   'Projection from analysis. Population and net migration series already on file; no new published year.'),
  ('2026-12-11', 'Aging world', null, 'Time',
   'https://www.magzter.com/stories/news/Time/THE-SILVER-LININGS-OF-AN-AGING-WORLD',
   'rejected',
   'Commentary with projections. Old-age dependency series already stored.'),
  ('2026-12-11', 'Musk fertility', null, 'X post by Elon Musk',
   'https://x.com/elonmusk/status/2130345644543905990',
   'rejected',
   'Social post. Not a statistical table. Fertility series on file.'),
  ('2026-12-11', 'El Nino heat', null, 'Inquirer / AFP',
   'https://plus.inquirer.net/news/analysis-record-november-temps-hit-one-billion-people/',
   'rejected',
   'Climate analysis. Temperature series ends 2025; 2026 not published.'),
  ('2026-12-11', 'Israel government', null, 'Daily Edition',
   'https://thedailyedition.news/edition/2026-12-11',
   'rejected',
   'Political news. No population figure.'),
  ('2026-12-11', 'Global population', null, 'WorldStats / UN',
   'https://worldstats.org/',
   'rejected',
   'Live estimate derived from existing UN series. No new published country-year.')
on conflict (observed_on, topic, source_url) do update set
  decision = excluded.decision,
  reason = excluded.reason;

insert into run_reports (observed_on, sources_added, changes, bugfixes, gaps)
values (
  '2026-12-11',
  'No new country-year series. Lead topics rejected as projections, commentary, or posts. Existing series (population, fertility, old-age dependency, temperature, net migration) already cover the subjects. Social posts stored with publish day.',
  'Six topics for 11 December: US population decline projection, aging world dependency, Musk fertility warning, El Niño record heat exposure, Israel new government, global population growth. Map and chart open on focus countries (USA, ITA, BOL, ISR, IND). Analysis labeled with page date. Days 9-10 noted as thin or missed in prior runs.',
  'Integrity run before push. Smoke to be recorded after deploy.',
  'Still empty: 2026 temperature, Palestine calorie and some refugee cells, city boundaries, drug prevalence. Incident counts left out. No CONFLICT lines inventing numbers. Integrity: file check passed, database skipped locally. Missed full topics for 9-10 December if not previously stored.'
)
on conflict (observed_on) do update set
  sources_added = excluded.sources_added,
  changes = excluded.changes,
  bugfixes = excluded.bugfixes,
  gaps = excluded.gaps;
