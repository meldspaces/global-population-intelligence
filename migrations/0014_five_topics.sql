-- 29 November needs five topics. These three are from that day's public record.
-- None is a country-year table, so none is imported. The two already on the rail stay.

insert into reports (
  slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of,
  series_codes, analysis, span
)
values
  ('myanmar-airstrikes',
   'Myanmar airstrikes killed civilians. The counts do not match.',
   'Strikes on 28 November hit a wedding venue, a market area, and, on a separate day, a school. Publishers do not agree on the toll.',
   'Myanmar', 'conflict', 'swords', 96, 80, '2026-11-29',
   '{}', '[]'::jsonb, 'regular'),
  ('southern-california-earthquake',
   'A magnitude 5 earthquake struck near Manhattan Beach.',
   'USGS reviewed the event. It is not a temperature series and it is not a casualty table.',
   'California', 'hazard', 'globe', 94, 90, '2026-11-29',
   '{}', '[]'::jsonb, 'regular'),
  ('israel-coalition-talks',
   'Netanyahu offered Eisenkot the first turn in a unity government.',
   'The offer is a political report. It is not a population statistic.',
   'Israel', 'politics', 'landmark', 92, 84, '2026-11-29',
   '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set
  title = excluded.title,
  dek = excluded.dek,
  tab_label = excluded.tab_label,
  priority = excluded.priority,
  as_of = excluded.as_of,
  updated_at = now();

insert into interest_findings (
  observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel
)
values
  ('2026-11-29', 'Myanmar airstrikes on a wedding and a market', 'conflict',
   'The Guardian reports at least 30 people killed on 28 November, about 20 of them at a wedding in Moe Bye. The Associated Press reports more than 70 killed across strikes on two days. The counts were not combined and were not imported.',
   'Myanmar airstrikes 29 November 2026', 96,
   'https://www.theguardian.com/world/2026/nov/28/myanmar-military-airstrikes-on-wedding-and-market-kill-dozens',
   'myanmar-airstrikes', 'shipped', 'press'),
  ('2026-11-29', 'Magnitude 5 earthquake near Manhattan Beach', 'hazard',
   'USGS records a reviewed magnitude 5.0 earthquake 5 km southwest of Manhattan Beach at 17:30 UTC on 28 November, depth 12.8 km. A second USGS catalog lists 5.1. Neither figure was written into another series.',
   'Los Angeles earthquake 28 November 2026', 94,
   'https://earthquake.usgs.gov/earthquakes/eventpage/ci41581136',
   'southern-california-earthquake', 'shipped', 'press'),
  ('2026-11-29', 'Netanyahu offers Eisenkot the first turn as prime minister', 'politics',
   'Reuters reports that Benjamin Netanyahu said he would serve second in a rotation if Gadi Eisenkot led a unity government first. No statistical table was attached.',
   'Netanyahu Eisenkot unity government 29 November 2026', 92,
   'https://www.reuters.com/world/middle-east/risk-losing-power-netanyahu-makes-long-shot-unity-appeal-rival-eisenkot-2026-11-28/',
   'israel-coalition-talks', 'shipped', 'press')
on conflict (observed_on, topic) do update set
  summary = excluded.summary,
  priority = excluded.priority,
  source_url = excluded.source_url,
  report_slug = excluded.report_slug,
  pipeline_status = excluded.pipeline_status;

insert into topic_context (
  observed_on, report_slug, label, value_text, aligned, series_code, source_url, note
)
values
  ('2026-11-29', 'myanmar-airstrikes', 'Myanmar', 'Counts disagree', false, null,
   'https://www.theguardian.com/world/2026/nov/28/myanmar-military-airstrikes-on-wedding-and-market-kill-dozens',
   'The Guardian says at least 30 killed on Saturday. The Associated Press says more than 70 over two days. Neither number was imported.'),
  ('2026-11-29', 'southern-california-earthquake', 'California', 'M5.0', false, null,
   'https://earthquake.usgs.gov/earthquakes/eventpage/ci41581136',
   'USGS event ci41581136. Catalog CI lists 5.0 and catalog US lists 5.1. This is not an annual country table.'),
  ('2026-11-29', 'israel-coalition-talks', 'Israel', 'Rotation offer', false, null,
   'https://www.reuters.com/world/middle-east/risk-losing-power-netanyahu-makes-long-shot-unity-appeal-rival-eisenkot-2026-11-28/',
   'A political offer. No population series matches it, and none was substituted.')
on conflict (observed_on, report_slug) do update set
  label = excluded.label,
  value_text = excluded.value_text,
  aligned = excluded.aligned,
  note = excluded.note;

insert into topic_trends (
  observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check
)
values
  ('2026-11-29', 'myanmar-airstrikes', 'Myanmar', 1, 1, 1,
   'First recorded day for this page.',
   'The Guardian reports at least 30 people killed on 28 November, including about 20 at a wedding in Moe Bye. The Associated Press reports more than 70 killed across two days of strikes. The BBC reports at least 21 dead at the wedding site. The figures were not averaged and were not added to a series.'),
  ('2026-11-29', 'southern-california-earthquake', 'California', 1, 1, 1,
   'First recorded day for this page.',
   'USGS catalog CI records magnitude 5.0 at 33.857 N, 118.460 W, depth 12.8 km, on 28 November at 17:30 UTC. Catalog US records 5.1. No casualty total was published on the event page used here, and none was invented.'),
  ('2026-11-29', 'israel-coalition-talks', 'Israel', 1, 1, 1,
   'First recorded day for this page.',
   'Reuters reports that Netanyahu offered to let Eisenkot serve first in a rotation. Eisenkot has until 6 December to form a government, with a possible 14-day extension. This is not a statistical series.')
on conflict (observed_on, report_slug) do update set
  label = excluded.label,
  fact_check = excluded.fact_check,
  trend_note = excluded.trend_note;

insert into report_links (
  report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason,
  bias_author, bias_account, bias_post
)
select r.id, v.kind, v.title, v.url, v.author, v.published_on, v.excerpt, v.relevance, v.reason,
       'Unrated', 'Unrated', 'Unrated'
from reports r
join (
  values
    ('myanmar-airstrikes', 'article',
     'Myanmar military airstrikes on wedding and market kill at least 30',
     'https://www.theguardian.com/world/2026/nov/28/myanmar-military-airstrikes-on-wedding-and-market-kill-dozens',
     'The Guardian', date '2026-11-28',
     'At least 30 killed on Saturday, about 20 of them at a wedding venue in Moe Bye.',
     92, 'A primary press account of the Saturday strikes.'),
    ('myanmar-airstrikes', 'article',
     'Myanmar opposition groups report more than 70 killed in military airstrikes',
     'https://apnews.com/article/airstrikes-myanmar-military-school-wedding-civil-war-e4d4d09af55efd4dda796f193ec01cea',
     'Associated Press', date '2026-11-29',
     'Opposition groups report more than 70 killed over two days, including 21 at a wedding near a displacement camp.',
     90, 'A second count of the same strikes. It does not match the Guardian figure.'),
    ('southern-california-earthquake', 'data',
     'M 5.0 - 5 km SW of Manhattan Beach, CA',
     'https://earthquake.usgs.gov/earthquakes/eventpage/ci41581136',
     'USGS', date '2026-11-28',
     'Reviewed event ci41581136. Catalog CI magnitude 5.0. Catalog US magnitude 5.1.',
     96, 'The instrument record for this earthquake. Not an annual country series.'),
    ('israel-coalition-talks', 'article',
     'At risk of losing power, Netanyahu makes unity appeal to rival Eisenkot',
     'https://www.reuters.com/world/middle-east/risk-losing-power-netanyahu-makes-long-shot-unity-appeal-rival-eisenkot-2026-11-28/',
     'Reuters', date '2026-11-28',
     'Netanyahu said he would serve second if Eisenkot led a unity government first.',
     94, 'The report of the offer. Not a population table.')
) as v(slug, kind, title, url, author, published_on, excerpt, relevance, reason)
  on r.slug = v.slug
on conflict (report_id, url) do update set
  excerpt = excluded.excerpt,
  relevance_reason = excluded.relevance_reason;

insert into report_people (report_id, name, role, source_title, source_url)
select r.id, 'Benjamin Netanyahu', 'Prime minister of Israel',
       'At risk of losing power, Netanyahu makes unity appeal to rival Eisenkot',
       'https://www.reuters.com/world/middle-east/risk-losing-power-netanyahu-makes-long-shot-unity-appeal-rival-eisenkot-2026-11-28/'
from reports r where r.slug = 'israel-coalition-talks'
on conflict (report_id, name, source_url) do nothing;

insert into report_people (report_id, name, role, source_title, source_url)
select r.id, 'Gadi Eisenkot', 'Head of the Yashar party, asked to form a government',
       'At risk of losing power, Netanyahu makes unity appeal to rival Eisenkot',
       'https://www.reuters.com/world/middle-east/risk-losing-power-netanyahu-makes-long-shot-unity-appeal-rival-eisenkot-2026-11-28/'
from reports r where r.slug = 'israel-coalition-talks'
on conflict (report_id, name, source_url) do nothing;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values
  ('2026-11-29', 'Myanmar airstrikes', null, 'The Guardian and the Associated Press',
   'https://apnews.com/article/airstrikes-myanmar-military-school-wedding-civil-war-e4d4d09af55efd4dda796f193ec01cea',
   'rejected',
   'Two incident counts of the same strikes do not match. No country-year table was found. Nothing was imported.'),
  ('2026-11-29', 'Manhattan Beach earthquake', null, 'USGS',
   'https://earthquake.usgs.gov/earthquakes/eventpage/ci41581136',
   'rejected',
   'An event record, not an annual country series. The magnitude was not copied into another table.'),
  ('2026-11-29', 'Israel coalition talks', null, 'Reuters',
   'https://www.reuters.com/world/middle-east/risk-losing-power-netanyahu-makes-long-shot-unity-appeal-rival-eisenkot-2026-11-28/',
   'rejected',
   'A political report. No statistical series matches it.')
on conflict (observed_on, topic, source_url) do update set
  decision = excluded.decision,
  reason = excluded.reason;
