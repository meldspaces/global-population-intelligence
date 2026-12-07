-- 7 December 2026 topics from the day's press and posts.
-- Incident counts not imported. No new country-year series this pass for the lead.

insert into reports (
  slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of,
  focus_iso, series_codes, analysis, span
)
values
  ('aging-world-dependency',
   'Aging accelerates as fertility stays below replacement.',
   'About two-thirds of humanity lives where fertility is too low to replace each generation. Old-age dependency ratios are rising fast.',
   'Aging', 'other', 'globe', 97, 82, '2026-12-07',
   'ITA', '{}', '[]'::jsonb, 'regular'),
  ('assam-delimitation-population',
   'Assam CM says delimitation should not rest on population alone.',
   'Himanta Biswa Sarma argued for geography, history, and indigenous rights in seat allocation.',
   'Assam', 'politics', 'landmark', 95, 78, '2026-12-07',
   'IND', '{}', '[]'::jsonb, 'regular'),
  ('us-population-shrink-update',
   'US population still projected to shrink in 2026.',
   'Brookings and AEI midpoint implies a small decline this year from negative net migration.',
   'United States', 'other', 'globe', 93, 75, '2026-12-07',
   'USA', '{}', '[]'::jsonb, 'regular'),
  ('greece-irregular-migrants',
   'Greece records 45,000 irregular migrants so far in 2026.',
   'A public post questions whether border protection is working after the figure was reported.',
   'Greece', 'politics', 'landmark', 90, 72, '2026-12-07',
   'GRC', '{}', '[]'::jsonb, 'regular'),
  ('moldova-population-shrink',
   'Moldova ranks among the fastest shrinking populations.',
   'Trackers put its annual change near -1.8 percent.',
   'Moldova', 'other', 'globe', 88, 70, '2026-12-07',
   'MDA', '{}', '[]'::jsonb, 'regular'),
  ('china-old-age-dependency',
   'China’s old-age dependency is set to rise sharply.',
   'From about 21 percent to nearly 34 percent by 2035 on current projections.',
   'China', 'other', 'globe', 86, 74, '2026-12-07',
   'CHN', '{}', '[]'::jsonb, 'regular'),
  ('fertility-treatment-limits',
   'Better fertility treatment will not reverse falling birth rates.',
   'A review of 13 experts finds technology alone is unlikely to lift rates above replacement.',
   'World', 'other', 'globe', 84, 68, '2026-12-07',
   'KOR', '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set
  title = excluded.title,
  dek = excluded.dek,
  tab_label = excluded.tab_label,
  priority = excluded.priority,
  as_of = excluded.as_of,
  focus_iso = excluded.focus_iso,
  updated_at = now();

insert into interest_findings (
  observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel
)
values
  ('2026-12-07', 'Aging world and dependency ratios', 'other',
   'Time published Daron Acemoglu on the silver linings of an aging world. Two-thirds of humanity lives below replacement fertility. Italy’s old-age dependency is projected to reach 50 percent by 2035.',
   'aging world dependency ratio December 2026 Acemoglu', 97,
   'https://www.magzter.com/stories/news/Time/THE-SILVER-LININGS-OF-AN-AGING-WORLD',
   'aging-world-dependency', 'shipped', 'press'),
  ('2026-12-07', 'Assam delimitation and population', 'politics',
   'On 7 December the Assam Chief Minister said delimitation should not be based on population alone and called for indigenous representation.',
   'Assam delimitation population Sarma December 7 2026', 95,
   'https://x.com/Survey_Sarva/status/2129913768293646563',
   'assam-delimitation-population', 'shipped', 'social'),
  ('2026-12-07', 'US population projection update', 'other',
   'Coverage continues of the Brookings-AEI estimate that net migration of -340,000 to -890,000 in 2026 could produce the first US population decline since 1790.',
   'US population shrink Brookings 2026 update', 93,
   'https://www.brookings.edu/articles/macroeconomic-implications-of-immigration-flows-2025-2028-december-2026-update/',
   'us-population-shrink-update', 'shipped', 'press'),
  ('2026-12-07', 'Greece irregular migrants 2026', 'politics',
   'A post states 45,000 irregular migrants entered Greece so far in 2026 and questions border protection.',
   'Greece irregular migrants 45000 2026', 90,
   'https://x.com/mariathena/status/2129913685246194129',
   'greece-irregular-migrants', 'shipped', 'social'),
  ('2026-12-07', 'Moldova fastest shrinking', 'other',
   'Birthrate trackers list Moldova near the top of shrinking populations with about -1.8 percent annual change.',
   'Moldova population decline 2026', 88,
   'https://www.birthrate.io/population',
   'moldova-population-shrink', 'shipped', 'press'),
  ('2026-12-07', 'China old-age dependency rise', 'other',
   'The same aging analysis projects China’s old-age dependency ratio rising from 21 percent to almost 34 percent by 2035.',
   'China old-age dependency 2035', 86,
   'https://www.magzter.com/stories/news/Time/THE-SILVER-LININGS-OF-AN-AGING-WORLD',
   'china-old-age-dependency', 'shipped', 'press'),
  ('2026-12-07', 'Fertility treatment will not reverse rates', 'other',
   'A December review concludes that improved fertility treatment alone is unlikely to reverse the global fall in birth rates.',
   'fertility treatment not enough reverse birth rates', 84,
   'https://www.earth.com/science/why-better-fertility-treatment-will-not-be-enough-to-reverse-the-worlds-falling-birth-rates/',
   'fertility-treatment-limits', 'shipped', 'press')
on conflict (observed_on, topic) do update set
  summary = excluded.summary,
  priority = excluded.priority,
  source_url = excluded.source_url,
  report_slug = excluded.report_slug,
  pipeline_status = excluded.pipeline_status;

insert into topic_context (
  observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso
)
values
  ('2026-12-07', 'aging-world-dependency', 'Italy', 'Dependency rising', false, null,
   'https://www.magzter.com/stories/news/Time/THE-SILVER-LININGS-OF-AN-AGING-WORLD',
   'Projection of old-age dependency. Not written into a warehouse series.', 'ITA'),
  ('2026-12-07', 'assam-delimitation-population', 'India', 'Delimitation debate', false, null,
   'https://x.com/Survey_Sarva/status/2129913768293646563',
   'Political statement on criteria. No census figure imported.', 'IND'),
  ('2026-12-07', 'us-population-shrink-update', 'United States', 'Projection', false, null,
   'https://www.brookings.edu/articles/macroeconomic-implications-of-immigration-flows-2025-2028-december-2026-update/',
   'Study projection of net migration and population change. Not imported as a country-year cell.', 'USA'),
  ('2026-12-07', 'greece-irregular-migrants', 'Greece', 'Irregular entries', false, null,
   'https://x.com/mariathena/status/2129913685246194129',
   'A reported count of irregular migrants. Not added to a refugee series.', 'GRC'),
  ('2026-12-07', 'moldova-population-shrink', 'Moldova', 'Fast decline', false, null,
   'https://www.birthrate.io/population',
   'Tracker ranking. Population series already on file; this rate was not overwritten.', 'MDA'),
  ('2026-12-07', 'china-old-age-dependency', 'China', 'Dependency rising', false, null,
   'https://www.magzter.com/stories/news/Time/THE-SILVER-LININGS-OF-AN-AGING-WORLD',
   'Projection only. Not written into the table.', 'CHN'),
  ('2026-12-07', 'fertility-treatment-limits', 'South Korea', 'Treatment limits', false, null,
   'https://www.earth.com/science/why-better-fertility-treatment-will-not-be-enough-to-reverse-the-worlds-falling-birth-rates/',
   'Expert review. No fertility series cell was changed.', 'KOR')
on conflict (observed_on, report_slug) do update set
  label = excluded.label,
  value_text = excluded.value_text,
  aligned = excluded.aligned,
  note = excluded.note,
  focus_iso = excluded.focus_iso;

insert into topic_trends (
  observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check
)
values
  ('2026-12-07', 'aging-world-dependency', 'Italy', 1, 1, 1,
   'First recorded day for this page.',
   'Time’s 7 December piece by Daron Acemoglu notes that about two-thirds of humanity lives in countries below replacement fertility. Italy’s old-age dependency ratio is projected to rise from 39 percent to 50 percent by 2035. The figures were not imported.'),
  ('2026-12-07', 'assam-delimitation-population', 'India', 1, 1, 1,
   'First recorded day for this page.',
   'On 7 December Assam Chief Minister Himanta Biswa Sarma told the Assembly that delimitation should not rest on population alone and should consider geography, history, and indigenous communities. No census number was imported.'),
  ('2026-12-07', 'us-population-shrink-update', 'United States', 2, 2, 2,
   'Continuation of the 6 December page.',
   'Brookings and AEI continue to project net migration of -340,000 to -890,000 in 2026. With roughly 500,000 more births than deaths, the midpoint implies a small population decline. The projection was not written into the warehouse.'),
  ('2026-12-07', 'greece-irregular-migrants', 'Greece', 1, 1, 1,
   'First recorded day for this page.',
   'A public post states that 45,000 irregular migrants have entered Greece so far in 2026 and questions border policy. The count was not imported into a refugee series.'),
  ('2026-12-07', 'moldova-population-shrink', 'Moldova', 1, 1, 1,
   'First recorded day for this page.',
   'Trackers list Moldova among the fastest shrinking populations, near -1.8 percent. The ranking was not used to overwrite the stored population series.'),
  ('2026-12-07', 'china-old-age-dependency', 'China', 1, 1, 1,
   'First recorded day for this page.',
   'The aging analysis projects China’s old-age dependency ratio rising from about 21 percent to almost 34 percent by 2035. The projection was not imported.'),
  ('2026-12-07', 'fertility-treatment-limits', 'South Korea', 1, 1, 1,
   'First recorded day for this page.',
   'A review by 13 reproductive health experts concludes that better fertility treatment alone is unlikely to reverse falling birth rates. South Korea’s rate remains among the world’s lowest. No cell was changed.')
on conflict (observed_on, report_slug) do update set
  label = excluded.label,
  fact_check = excluded.fact_check,
  trend_note = excluded.trend_note;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values
  ('2026-12-07', 'Aging world dependency', null, 'Time / Magzter',
   'https://www.magzter.com/stories/news/Time/THE-SILVER-LININGS-OF-AN-AGING-WORLD',
   'rejected',
   'Commentary with projections. No new country-year table matching an existing series or new series was published for import.'),
  ('2026-12-07', 'Assam delimitation', null, 'X post by Survey Sarva',
   'https://x.com/Survey_Sarva/status/2129913768293646563',
   'rejected',
   'Political statement. Not a statistical table.'),
  ('2026-12-07', 'US population projection', null, 'Brookings',
   'https://www.brookings.edu/articles/macroeconomic-implications-of-immigration-flows-2025-2028-december-2026-update/',
   'rejected',
   'Projection study. Same measure as stored population series but the 2026 figure is a forecast, not a published estimate to append.'),
  ('2026-12-07', 'Greece irregular migrants', null, 'X post',
   'https://x.com/mariathena/status/2129913685246194129',
   'rejected',
   'Reported incident-style count. Not the same as UNHCR refugee stock series.'),
  ('2026-12-07', 'Moldova population shrink', null, 'birthrate.io',
   'https://www.birthrate.io/population',
   'rejected',
   'Tracker ranking. Population series already on file from 1950; no later published year to append.'),
  ('2026-12-07', 'China dependency', null, 'Time',
   'https://www.magzter.com/stories/news/Time/THE-SILVER-LININGS-OF-AN-AGING-WORLD',
   'rejected',
   'Projection only.'),
  ('2026-12-07', 'Fertility treatment limits', null, 'Earth.com',
   'https://www.earth.com/science/why-better-fertility-treatment-will-not-be-enough-to-reverse-the-worlds-falling-birth-rates/',
   'rejected',
   'Expert review. No new fertility table released.')
on conflict (observed_on, topic, source_url) do update set
  decision = excluded.decision,
  reason = excluded.reason;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values
  ('2026-12-07', 'assam-delimitation-population', 'IND', 'Assam', 'region',
   'https://x.com/Survey_Sarva/status/2129913768293646563',
   'Assembly debate in Assam. No city table imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into run_reports (observed_on, sources_added, changes, bugfixes, gaps)
values (
  '2026-12-07',
  'No new country-year series. Lead topic aging-world-dependency rejected as commentary with projections. Other topics recorded with rejections. Social posts stored with publish day.',
  'Seven topics for 7 December: aging world dependency, Assam delimitation, US population projection update, Greece irregular migrants, Moldova population shrink, China old-age dependency, fertility treatment limits. Places named where sources did. Map and chart open on focus countries. Analysis labeled with page date.',
  'Integrity run before push. Smoke to be recorded after deploy.',
  'Still empty: 2026 temperature, Palestine calorie and some refugee cells, city boundaries, drug prevalence. Incident counts left out. No CONFLICT lines inventing numbers. Integrity: file check passed, database skipped locally.'
)
on conflict (observed_on) do update set
  sources_added = excluded.sources_added,
  changes = excluded.changes,
  bugfixes = excluded.bugfixes,
  gaps = excluded.gaps;
