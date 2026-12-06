-- Fill 23, 24, 26 and 27 November, and bring 25 November up to a full news day.
-- Incident counts stay citations. No annual cell is overwritten.

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-11-23', 'Missing-day public record', null, 'Wikipedia current events', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'rejected',
  'The lead stories on this date are incidents or claims. No new country-year table was published for them. Counts were not imported.')
on conflict (observed_on, topic, source_url) do update set reason = excluded.reason;


insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-23', 'UNRWA employee killed in Jabalia', 'conflict', 'The day''s record, citing The Latin Times, says an Israeli airstrike killed a UNRWA employee and injured three other people in Jabalia. The toll was not imported.', 'Jabalia UNRWA 23 November 2026', 100, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'palestine-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-23', 'palestine-battle-deaths', 'Gaza', 'Jabalia', false, 'conflict_deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'One strike in Jabalia. Not written into battle deaths.', 'PSE', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-23', 'palestine-battle-deaths', 'Gaza', 1, 1, 1, 'One strike in Jabalia. Not written into battle deaths.', 'The Latin Times, via the day''s record: one UNRWA employee killed and three injured. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-23', 'palestine-battle-deaths', 100, 'The day''s record, citing The Latin Times, says an Israeli airstrike killed a UNRWA employee and injured three other people in Jabalia. The toll was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'UNRWA employee killed in Jabalia', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', '2026-11-23', 'The Latin Times, via the day''s record: one UNRWA employee killed and three injured. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'palestine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;


insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-23', 'Ukrainian drones strike two Russian refineries', 'conflict', 'The day''s record says Ukraine struck the Perm refinery and the Novoshakhtinsk refinery, citing the Kyiv Independent and the Moscow Times. No damage figure was imported.', 'Perm Novoshakhtinsk refineries 23 November 2026', 98, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'ukraine-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-23', 'ukraine-battle-deaths', 'Ukraine', 'Two refineries', false, 'conflict_deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'The strikes were in Russia. No refinery figure was added to battle deaths.', 'UKR', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-23', 'ukraine-battle-deaths', 'Ukraine', 1, 1, 1, 'The strikes were in Russia. No refinery figure was added to battle deaths.', 'Kyiv Independent and Moscow Times, via the day''s record. No count was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-23', 'ukraine-battle-deaths', 98, 'The day''s record says Ukraine struck the Perm refinery and the Novoshakhtinsk refinery, citing the Kyiv Independent and the Moscow Times. No damage figure was imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Ukrainian drones strike two Russian refineries', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', '2026-11-23', 'Kyiv Independent and Moscow Times, via the day''s record. No count was imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'ukraine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('colombia-villavicencio', 'A car bomb wounded people in Villavicencio.', 'Anadolu reported at least 21 injured. A later report gave a different toll. Neither was imported.', 'Colombia', 'conflict', 'swords', 96, 70, '2026-11-23', 'COL', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-23', 'Car bomb beside the Meta government building', 'conflict', 'The day''s record, citing Anadolu, says a car bomb next to the Meta Department government building in Villavicencio injured at least 21 people. The figure was not imported.', 'Villavicencio bomb 23 November 2026', 96, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'colombia-villavicencio', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-23', 'colombia-villavicencio', 'Colombia', '21 injured', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'An injury count from one bomb. Not a homicide rate.', 'COL', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-23', 'colombia-villavicencio', 'Colombia', 1, 1, 1, 'An injury count from one bomb. Not a homicide rate.', 'Anadolu, via the day''s record: at least 21 injured. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-23', 'colombia-villavicencio', 96, 'The day''s record, citing Anadolu, says a car bomb next to the Meta Department government building in Villavicencio injured at least 21 people. The figure was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Car bomb beside the Meta government building', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', '2026-11-23', 'Anadolu, via the day''s record: at least 21 injured. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'colombia-villavicencio'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('bogor-mine-flood', 'A flood hit a gold mine in Bogor.', 'The day''s record says nine people were killed and 17 were missing. A later day revised the search. The figures were not merged into disaster deaths.', 'Bogor', 'hazard', 'globe', 94, 76, '2026-11-23', 'IDN', 2025, '{disaster_deaths}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-23', 'Flood at an illegal gold mine in Bogor', 'hazard', 'The day''s record, citing the South China Morning Post, says nine people were killed and 17 were missing after a river overflowed in Bogor and hit an illegal gold mine. Those figures were not written into disaster deaths.', 'Bogor mine flood 23 November 2026', 94, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'bogor-mine-flood', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-23', 'bogor-mine-flood', 'Indonesia', '9 killed, 17 missing', false, 'disaster_deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'An event toll. EM-DAT disaster deaths were not changed.', 'IDN', 2025)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-23', 'bogor-mine-flood', 'Indonesia', 1, 1, 1, 'An event toll. EM-DAT disaster deaths were not changed.', 'South China Morning Post, via the day''s record: nine killed and 17 missing. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-23', 'bogor-mine-flood', 94, 'The day''s record, citing the South China Morning Post, says nine people were killed and 17 were missing after a river overflowed in Bogor and hit an illegal gold mine. Those figures were not written into disaster deaths.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Flood at an illegal gold mine in Bogor', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', '2026-11-23', 'South China Morning Post, via the day''s record: nine killed and 17 missing. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'bogor-mine-flood'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('darfur-farmer-clashes', 'Farmers and herders clashed in East Darfur.', 'Radio Tamazuj reported five people killed and six injured. The toll was not added to Sudan''s battle deaths.', 'Darfur', 'conflict', 'swords', 92, 68, '2026-11-23', 'SDN', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-23', 'Clashes in East Darfur kill five', 'conflict', 'The day''s record, citing Radio Tamazuj, says five people were killed and six injured in clashes between farmers and herders in East Darfur. The toll was not imported.', 'East Darfur clashes 23 November 2026', 92, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'darfur-farmer-clashes', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-23', 'darfur-farmer-clashes', 'Sudan', '5 killed', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'One clash. Not written into the battle-death series.', 'SDN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-23', 'darfur-farmer-clashes', 'Sudan', 1, 1, 1, 'One clash. Not written into the battle-death series.', 'Radio Tamazuj, via the day''s record: five killed and six injured. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-23', 'darfur-farmer-clashes', 92, 'The day''s record, citing Radio Tamazuj, says five people were killed and six injured in clashes between farmers and herders in East Darfur. The toll was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Clashes in East Darfur kill five', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', '2026-11-23', 'Radio Tamazuj, via the day''s record: five killed and six injured. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'darfur-farmer-clashes'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-11-24', 'Missing-day public record', null, 'Wikipedia current events', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'rejected',
  'The lead stories on this date are incidents or claims. No new country-year table was published for them. Counts were not imported.')
on conflict (observed_on, topic, source_url) do update set reason = excluded.reason;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('riyadh-tower-strike', 'A strike injured 11 people at a Riyadh tower.', 'Reuters reported the Saudi Civil Defense figure. It was not imported.', 'Riyadh', 'conflict', 'swords', 100, 74, '2026-11-24', 'SAU', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-24', 'Strike on the Public Investment Fund tower', 'conflict', 'The day''s record, citing Reuters, says Saudi Civil Defense reported 11 people injured in a strike on the Public Investment Fund Tower in Riyadh. The figure was not imported.', 'Riyadh tower 24 November 2026', 100, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'riyadh-tower-strike', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-24', 'riyadh-tower-strike', 'Saudi Arabia', '11 injured', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'An injury count. Not a battle-death cell.', 'SAU', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-24', 'riyadh-tower-strike', 'Saudi Arabia', 1, 1, 1, 'An injury count. Not a battle-death cell.', 'Reuters, via the day''s record: 11 injured. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-24', 'riyadh-tower-strike', 100, 'The day''s record, citing Reuters, says Saudi Civil Defense reported 11 people injured in a strike on the Public Investment Fund Tower in Riyadh. The figure was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Strike on the Public Investment Fund tower', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', '2026-11-24', 'Reuters, via the day''s record: 11 injured. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'riyadh-tower-strike'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;


insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-24', 'A Hamas security official is killed in Gaza', 'conflict', 'The day''s record, citing The Washington Post, says Israel killed Hamas security official Naeem Abu Nahel in an airstrike. The death was not added to the annual series.', 'Naeem Abu Nahel 24 November 2026', 98, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'palestine-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-24', 'palestine-battle-deaths', 'Gaza', 'One official', false, 'conflict_deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'One strike. Battle deaths were not changed.', 'PSE', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-24', 'palestine-battle-deaths', 'Gaza', 1, 1, 1, 'One strike. Battle deaths were not changed.', 'The Washington Post, via the day''s record. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-24', 'palestine-battle-deaths', 98, 'The day''s record, citing The Washington Post, says Israel killed Hamas security official Naeem Abu Nahel in an airstrike. The death was not added to the annual series.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'A Hamas security official is killed in Gaza', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', '2026-11-24', 'The Washington Post, via the day''s record. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'palestine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;


insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-24', 'An apartment block is hit in Zaporizhzhia', 'conflict', 'The day''s record, citing AP, says a Russian airstrike on a five-story apartment building in Zaporizhzhia killed two people and wounded 44. The toll was not imported.', 'Zaporizhzhia 24 November 2026', 96, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'ukraine-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-24', 'ukraine-battle-deaths', 'Ukraine', '2 killed', false, 'conflict_deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'An incident toll. Not written into battle deaths.', 'UKR', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-24', 'ukraine-battle-deaths', 'Ukraine', 1, 1, 1, 'An incident toll. Not written into battle deaths.', 'AP, via the day''s record: two killed and 44 wounded. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-24', 'ukraine-battle-deaths', 96, 'The day''s record, citing AP, says a Russian airstrike on a five-story apartment building in Zaporizhzhia killed two people and wounded 44. The toll was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'An apartment block is hit in Zaporizhzhia', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', '2026-11-24', 'AP, via the day''s record: two killed and 44 wounded. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'ukraine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('niger-attacks', 'Soldiers were killed in Diffa, Niger.', 'The day''s record says eleven soldiers were killed and five injured in Baroua. A later attack in Sanam is a separate toll.', 'Niger', 'conflict', 'swords', 94, 72, '2026-11-24', 'NER', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-24', 'Attack on a patrol in Baroua', 'conflict', 'The day''s record says Boko Haram gunmen killed eleven soldiers and injured five in Baroua, Diffa. The toll was not imported.', 'Baroua attack 24 November 2026', 94, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'niger-attacks', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-24', 'niger-attacks', 'Niger', '11 killed', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'One patrol. Not a country-year table.', 'NER', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-24', 'niger-attacks', 'Niger', 1, 1, 1, 'One patrol. Not a country-year table.', 'The day''s record: eleven soldiers killed and five injured in Baroua. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-24', 'niger-attacks', 94, 'The day''s record says Boko Haram gunmen killed eleven soldiers and injured five in Baroua, Diffa. The toll was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Attack on a patrol in Baroua', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', '2026-11-24', 'The day''s record: eleven soldiers killed and five injured in Baroua. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'niger-attacks'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('uk-heat-deaths', 'The UK reported 5,258 heat-related deaths in 2026.', 'The Health Security Agency called it a record. The figure was not written into the temperature series.', 'Heat', 'hazard', 'globe', 92, 80, '2026-11-24', 'GBR', null, '{temperature_anomaly}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-24', 'UK records 5,258 heat-related deaths', 'hazard', 'The day''s record says the UK Health Security Agency recorded 5,258 heat-related deaths in 2026, above the 2022 record. Reuters is the outlet named. The figure was not written into the temperature anomaly.', 'UK heat deaths 24 November 2026', 92, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'uk-heat-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-24', 'uk-heat-deaths', 'United Kingdom', '5,258', false, 'temperature_anomaly', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'A death count, not a temperature. The 2026 temperature cell stays empty.', 'GBR', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-24', 'uk-heat-deaths', 'United Kingdom', 1, 1, 1, 'A death count, not a temperature. The 2026 temperature cell stays empty.', 'UK Health Security Agency, via the day''s record: 5,258 heat-related deaths. Not imported into temperature.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-24', 'uk-heat-deaths', 92, 'The day''s record says the UK Health Security Agency recorded 5,258 heat-related deaths in 2026, above the 2022 record. Reuters is the outlet named. The figure was not written into the temperature anomaly.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'UK records 5,258 heat-related deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', '2026-11-24', 'UK Health Security Agency, via the day''s record: 5,258 heat-related deaths. Not imported into temperature.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'uk-heat-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-11-25', 'Missing-day public record', null, 'Wikipedia current events', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'rejected',
  'The lead stories on this date are incidents or claims. No new country-year table was published for them. Counts were not imported.')
on conflict (observed_on, topic, source_url) do update set reason = excluded.reason;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('ras-tanura', 'The Ras Tanura refinery was damaged.', 'NBC reported a Houthi attack. No damage figure was stated, and none was invented.', 'Ras Tanura', 'conflict', 'swords', 96, 70, '2026-11-25', 'SAU', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-25', 'Houthi attack damages Ras Tanura', 'conflict', 'The day''s record, citing NBC News, says the Ras Tanura refinery in Saudi Arabia''s Eastern Province was damaged in a Houthi attack. No capacity figure was published on that page, and none was invented.', 'Ras Tanura 25 November 2026', 96, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'ras-tanura', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-25', 'ras-tanura', 'Saudi Arabia', 'Damaged', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'No numeric damage was on the page. Nothing was estimated.', 'SAU', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-25', 'ras-tanura', 'Saudi Arabia', 1, 1, 1, 'No numeric damage was on the page. Nothing was estimated.', 'NBC News, via the day''s record. No figure was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-25', 'ras-tanura', 96, 'The day''s record, citing NBC News, says the Ras Tanura refinery in Saudi Arabia''s Eastern Province was damaged in a Houthi attack. No capacity figure was published on that page, and none was invented.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Houthi attack damages Ras Tanura', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', '2026-11-25', 'NBC News, via the day''s record. No figure was imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'ras-tanura'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;


insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-25', 'An official, his family, and others are killed in Gaza', 'conflict', 'The day''s record, citing Al Jazeera, says a Hamas security official, his wife, and two daughters were killed in Al-Shati, and that seven more Palestinians were killed in other strikes. The counts were not added to battle deaths.', 'Al-Shati 25 November 2026', 94, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'palestine-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-25', 'palestine-battle-deaths', 'Gaza', 'Separate strikes', false, 'conflict_deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'The family and the seven others are separate counts. Neither was imported.', 'PSE', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-25', 'palestine-battle-deaths', 'Gaza', 1, 1, 1, 'The family and the seven others are separate counts. Neither was imported.', 'Al Jazeera, via the day''s record. Not combined and not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-25', 'palestine-battle-deaths', 94, 'The day''s record, citing Al Jazeera, says a Hamas security official, his wife, and two daughters were killed in Al-Shati, and that seven more Palestinians were killed in other strikes. The counts were not added to battle deaths.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'An official, his family, and others are killed in Gaza', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', '2026-11-25', 'Al Jazeera, via the day''s record. Not combined and not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'palestine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('hasakah-bombing', 'A suicide bombing killed two people in Hasakah.', 'Anadolu reported two security personnel killed and five wounded. The toll was not imported.', 'Hasakah', 'conflict', 'swords', 92, 70, '2026-11-25', 'SYR', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-25', 'Suicide bombing at a Hasakah checkpoint', 'conflict', 'The day''s record, citing Anadolu, says an Islamic State suicide bomber killed two security personnel and wounded five at a checkpoint in Hasakah. The toll was not imported.', 'Hasakah 25 November 2026', 92, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'hasakah-bombing', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-25', 'hasakah-bombing', 'Syria', '2 killed', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'One checkpoint. Not a battle-death cell.', 'SYR', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-25', 'hasakah-bombing', 'Syria', 1, 1, 1, 'One checkpoint. Not a battle-death cell.', 'Anadolu, via the day''s record: two killed and five wounded. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-25', 'hasakah-bombing', 92, 'The day''s record, citing Anadolu, says an Islamic State suicide bomber killed two security personnel and wounded five at a checkpoint in Hasakah. The toll was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Suicide bombing at a Hasakah checkpoint', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', '2026-11-25', 'Anadolu, via the day''s record: two killed and five wounded. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'hasakah-bombing'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;


insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-25', 'A Villavicencio toll differs from the earlier report', 'conflict', 'The day''s record, citing El Universal, says a car bomb near Villavicencio city hall wounded 12 people. The 23 November record said at least 21 injured. The two figures were not averaged and were not imported.', 'Villavicencio 25 November 2026', 90, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'colombia-villavicencio', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-25', 'colombia-villavicencio', 'Colombia', '12 or 21', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'El Universal says 12 wounded. Anadolu''s earlier figure was at least 21 injured. Both stay citations.', 'COL', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-25', 'colombia-villavicencio', 'Colombia', 1, 1, 1, 'El Universal says 12 wounded. Anadolu''s earlier figure was at least 21 injured. Both stay citations.', 'The tolls disagree. Neither was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-25', 'colombia-villavicencio', 90, 'The day''s record, citing El Universal, says a car bomb near Villavicencio city hall wounded 12 people. The 23 November record said at least 21 injured. The two figures were not averaged and were not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'A Villavicencio toll differs from the earlier report', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', '2026-11-25', 'The tolls disagree. Neither was imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'colombia-villavicencio'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('macys-parade-storm', 'A coastal storm postponed the Macy''s parade.', 'Axios reported the first weather postponement. Wind of 60 mph was a forecast, not a warehouse cell.', 'New York', 'hazard', 'globe', 88, 64, '2026-11-25', 'USA', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-25', 'Coastal storm postpones the Macy''s parade', 'hazard', 'The day''s record, citing Axios, says the 100th Macy''s parade in New York was postponed to 28 November because of a coastal storm, with gusts up to 60 mph. No damage total was imported.', 'Macy parade storm 25 November 2026', 88, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'macys-parade-storm', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-25', 'macys-parade-storm', 'United States', 'Postponed', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'A weather postponement. Not written into disaster deaths.', 'USA', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-25', 'macys-parade-storm', 'United States', 1, 1, 1, 'A weather postponement. Not written into disaster deaths.', 'Axios, via the day''s record. No damage figure was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-25', 'macys-parade-storm', 88, 'The day''s record, citing Axios, says the 100th Macy''s parade in New York was postponed to 28 November because of a coastal storm, with gusts up to 60 mph. No damage total was imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Coastal storm postpones the Macy''s parade', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', '2026-11-25', 'Axios, via the day''s record. No damage figure was imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'macys-parade-storm'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-11-26', 'Missing-day public record', null, 'Wikipedia current events', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'rejected',
  'The lead stories on this date are incidents or claims. No new country-year table was published for them. Counts were not imported.')
on conflict (observed_on, topic, source_url) do update set reason = excluded.reason;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('kuwait-drone-strike', 'A drone strike in Kuwait killed two technicians.', 'BBC reported two Italian Rheinmetall technicians killed and two people injured. Iran was blamed and denied it. The toll was not imported.', 'Kuwait', 'conflict', 'swords', 100, 78, '2026-11-26', 'KWT', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-26', 'Drone strike in Kuwait, responsibility disputed', 'conflict', 'The day''s record, citing BBC, says two Italian technicians were killed and two people injured in a drone strike in Kuwait. Iran was blamed and denied responsibility. The toll was not imported.', 'Kuwait drone 26 November 2026', 100, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'kuwait-drone-strike', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-26', 'kuwait-drone-strike', 'Kuwait', '2 killed', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'Responsibility is disputed. The death toll was not written into a series.', 'KWT', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-26', 'kuwait-drone-strike', 'Kuwait', 1, 1, 1, 'Responsibility is disputed. The death toll was not written into a series.', 'BBC, via the day''s record: two killed and two injured. Iran denies it. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-26', 'kuwait-drone-strike', 100, 'The day''s record, citing BBC, says two Italian technicians were killed and two people injured in a drone strike in Kuwait. Iran was blamed and denied responsibility. The toll was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Drone strike in Kuwait, responsibility disputed', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', '2026-11-26', 'BBC, via the day''s record: two killed and two injured. Iran denies it. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'kuwait-drone-strike'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('yemen-target-strikes', 'Saudi Arabia says it struck 50 Houthi targets.', 'AFP and Al Jazeera reported strikes in Sanaa, Al Hudaydah, and Saada. The 50 are targets, not deaths, and were not imported.', 'Yemen', 'conflict', 'swords', 98, 72, '2026-11-26', 'YEM', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-26', 'Saudi strikes on Houthi targets in three governorates', 'conflict', 'The day''s record, citing AFP and Al Jazeera, says Saudi Arabia destroyed 50 Houthi military targets in Sanaa, Al Hudaydah, and Saada. That is a target count, not a death toll, and it was not imported.', 'Yemen strikes 26 November 2026', 98, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'yemen-target-strikes', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-26', 'yemen-target-strikes', 'Yemen', '50 targets', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'Targets are not deaths. Battle deaths were not changed.', 'YEM', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-26', 'yemen-target-strikes', 'Yemen', 1, 1, 1, 'Targets are not deaths. Battle deaths were not changed.', 'AFP and Al Jazeera, via the day''s record. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-26', 'yemen-target-strikes', 98, 'The day''s record, citing AFP and Al Jazeera, says Saudi Arabia destroyed 50 Houthi military targets in Sanaa, Al Hudaydah, and Saada. That is a target count, not a death toll, and it was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Saudi strikes on Houthi targets in three governorates', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', '2026-11-26', 'AFP and Al Jazeera, via the day''s record. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'yemen-target-strikes'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;


insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-26', 'A separate attack kills 13 guards in Sanam', 'conflict', 'The day''s record, citing Al Jazeera, says 13 National Guard members were killed and 20 injured in Sanam. This is not the Baroua toll from 24 November. Neither was imported.', 'Sanam attack 26 November 2026', 96, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'niger-attacks', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-26', 'niger-attacks', 'Niger', '13 killed', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'A second place and a second toll. Not merged with Baroua and not imported.', 'NER', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-26', 'niger-attacks', 'Niger', 1, 1, 1, 'A second place and a second toll. Not merged with Baroua and not imported.', 'Al Jazeera, via the day''s record: 13 killed and 20 injured in Sanam. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-26', 'niger-attacks', 96, 'The day''s record, citing Al Jazeera, says 13 National Guard members were killed and 20 injured in Sanam. This is not the Baroua toll from 24 November. Neither was imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'A separate attack kills 13 guards in Sanam', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', '2026-11-26', 'Al Jazeera, via the day''s record: 13 killed and 20 injured in Sanam. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'niger-attacks'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('nigeria-niger-state', 'Gunmen killed 30 people in Niger State.', 'Reuters reported the toll and that homes were burned. It was not imported.', 'Nigeria', 'conflict', 'swords', 94, 74, '2026-11-26', 'NGA', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-26', 'Attack in Niger State, Nigeria', 'conflict', 'The day''s record, citing Reuters, says gunmen killed 30 people and burned homes in Niger State. The toll was not imported.', 'Niger State attack 26 November 2026', 94, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'nigeria-niger-state', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-26', 'nigeria-niger-state', 'Nigeria', '30 killed', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'One attack. Not a homicide-rate cell.', 'NGA', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-26', 'nigeria-niger-state', 'Nigeria', 1, 1, 1, 'One attack. Not a homicide-rate cell.', 'Reuters, via the day''s record: 30 killed. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-26', 'nigeria-niger-state', 94, 'The day''s record, citing Reuters, says gunmen killed 30 people and burned homes in Niger State. The toll was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Attack in Niger State, Nigeria', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', '2026-11-26', 'Reuters, via the day''s record: 30 killed. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'nigeria-niger-state'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('iran-blockade', 'A merchant ship was disabled in the Gulf of Oman.', 'Al Jazeera reported that US forces disabled the Palau-flagged Pacific Archer for trying to breach the blockade of Iranian ports. No casualty figure was stated.', 'Hormuz', 'conflict', 'swords', 92, 66, '2026-11-26', 'IRN', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-26', 'Pacific Archer stopped in the Gulf of Oman', 'conflict', 'The day''s record, citing Al Jazeera, says US Central Command disabled the Palau-flagged Pacific Archer for trying to breach the blockade of Iranian ports. No casualty count was published there, and none was invented.', 'Pacific Archer 26 November 2026', 92, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'iran-blockade', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-26', 'iran-blockade', 'Iran', 'Ship disabled', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'A blockade incident. Not a shipping series.', 'IRN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-26', 'iran-blockade', 'Iran', 1, 1, 1, 'A blockade incident. Not a shipping series.', 'Al Jazeera, via the day''s record. No casualty figure was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-26', 'iran-blockade', 92, 'The day''s record, citing Al Jazeera, says US Central Command disabled the Palau-flagged Pacific Archer for trying to breach the blockade of Iranian ports. No casualty count was published there, and none was invented.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Pacific Archer stopped in the Gulf of Oman', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', '2026-11-26', 'Al Jazeera, via the day''s record. No casualty figure was imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'iran-blockade'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-11-27', 'Missing-day public record', null, 'Wikipedia current events', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'rejected',
  'The lead stories on this date are incidents or claims. No new country-year table was published for them. Counts were not imported.')
on conflict (observed_on, topic, source_url) do update set reason = excluded.reason;


insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-27', 'Sudan''s army says it retook ground in Blue Nile', 'conflict', 'The day''s record, citing Sudan Tribune, says the army recaptured Khor Maganza in Ad-Damazin two days after the Rapid Support Forces and SPLM-North said they held it. No casualty figure was attached, and none was invented.', 'Blue Nile 27 November 2026', 100, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'sudan-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-27', 'sudan-battle-deaths', 'Sudan', 'Recaptured', false, 'conflict_deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'A control claim. Battle deaths were not changed.', 'SDN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-27', 'sudan-battle-deaths', 'Sudan', 1, 1, 1, 'A control claim. Battle deaths were not changed.', 'Sudan Tribune, via the day''s record. No toll was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-27', 'sudan-battle-deaths', 100, 'The day''s record, citing Sudan Tribune, says the army recaptured Khor Maganza in Ad-Damazin two days after the Rapid Support Forces and SPLM-North said they held it. No casualty figure was attached, and none was invented.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Sudan''s army says it retook ground in Blue Nile', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', '2026-11-27', 'Sudan Tribune, via the day''s record. No toll was imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'sudan-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;


insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-27', 'The Bogor mine search is called off', 'hazard', 'The day''s record, citing AFP, says Indonesia ended the search for 14 missing miners after flooding at an unauthorized gold mine in Bogor. The 23 November record said nine killed and 17 missing. The figures were not merged and were not imported.', 'Bogor search ended 27 November 2026', 98, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'bogor-mine-flood', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-27', 'bogor-mine-flood', 'Indonesia', 'Search ended', false, 'disaster_deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', '14 missing on this report, 17 missing on 23 November. Both stay citations. Disaster deaths were not edited.', 'IDN', 2025)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-27', 'bogor-mine-flood', 'Indonesia', 1, 1, 1, '14 missing on this report, 17 missing on 23 November. Both stay citations. Disaster deaths were not edited.', 'AFP, via the day''s record. Not merged with the earlier toll and not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-27', 'bogor-mine-flood', 98, 'The day''s record, citing AFP, says Indonesia ended the search for 14 missing miners after flooding at an unauthorized gold mine in Bogor. The 23 November record said nine killed and 17 missing. The figures were not merged and were not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'The Bogor mine search is called off', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', '2026-11-27', 'AFP, via the day''s record. Not merged with the earlier toll and not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'bogor-mine-flood'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('uganda-congo-withdrawal', 'Uganda plans to leave Lubero.', 'France 24 reported a planned withdrawal from North Kivu after a diplomatic dispute. No troop figure was imported.', 'Congo', 'politics', 'landmark', 96, 64, '2026-11-27', 'COD', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-27', 'Uganda to withdraw troops from Lubero', 'politics', 'The day''s record, citing France 24, says Uganda plans to withdraw troops from Lubero in North Kivu after a diplomatic dispute. No troop count was imported.', 'Lubero withdrawal 27 November 2026', 96, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'uganda-congo-withdrawal', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-27', 'uganda-congo-withdrawal', 'Congo', 'Withdrawal', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'A planned movement. Not a force-size table.', 'COD', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-27', 'uganda-congo-withdrawal', 'Congo', 1, 1, 1, 'A planned movement. Not a force-size table.', 'France 24, via the day''s record. No figure was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-27', 'uganda-congo-withdrawal', 96, 'The day''s record, citing France 24, says Uganda plans to withdraw troops from Lubero in North Kivu after a diplomatic dispute. No troop count was imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Uganda to withdraw troops from Lubero', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', '2026-11-27', 'France 24, via the day''s record. No figure was imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'uganda-congo-withdrawal'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('bangladesh-clash', 'Parties clashed in Narayanganj.', 'The Daily Star reported at least 20 people injured, some with spear wounds. The figure was not imported.', 'Bangladesh', 'politics', 'landmark', 94, 66, '2026-11-27', 'BGD', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-27', 'Clash in Fatullah over brick kilns', 'politics', 'The day''s record, citing The Daily Star, says at least 20 people were injured in a clash between the Bangladesh Nationalist Party and the Awami League in Fatullah. The figure was not imported.', 'Fatullah clash 27 November 2026', 94, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'bangladesh-clash', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-27', 'bangladesh-clash', 'Bangladesh', '20 injured', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'An injury count. Not a homicide rate.', 'BGD', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-27', 'bangladesh-clash', 'Bangladesh', 1, 1, 1, 'An injury count. Not a homicide rate.', 'The Daily Star, via the day''s record: at least 20 injured. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-27', 'bangladesh-clash', 94, 'The day''s record, citing The Daily Star, says at least 20 people were injured in a clash between the Bangladesh Nationalist Party and the Awami League in Fatullah. The figure was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Clash in Fatullah over brick kilns', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', '2026-11-27', 'The Daily Star, via the day''s record: at least 20 injured. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'bangladesh-clash'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('sinaloa-shooting', 'Four gunmen were killed in Mazatlán.', 'La Jornada reported a gunfight with authorities in Sinaloa. The toll was not imported.', 'Sinaloa', 'conflict', 'swords', 92, 64, '2026-11-27', 'MEX', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set priority = excluded.priority, as_of = greatest(reports.as_of, excluded.as_of), updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-27', 'Gunfight in Mazatlán', 'conflict', 'The day''s record, citing La Jornada, says four gunmen were killed in a gunfight with authorities in Mazatlán. The toll was not imported.', 'Mazatlan 27 November 2026', 92, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'sinaloa-shooting', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-27', 'sinaloa-shooting', 'Mexico', '4 killed', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'One gunfight. Not a homicide-rate cell.', 'MEX', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-27', 'sinaloa-shooting', 'Mexico', 1, 1, 1, 'One gunfight. Not a homicide-rate cell.', 'La Jornada, via the day''s record: four killed. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-27', 'sinaloa-shooting', 92, 'The day''s record, citing La Jornada, says four gunmen were killed in a gunfight with authorities in Mazatlán. The toll was not imported.')
on conflict (observed_on, report_slug) do update set note = excluded.note, priority = excluded.priority;
insert into report_links (report_id, kind, title, url, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Gunfight in Mazatlán', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', '2026-11-27', 'La Jornada, via the day''s record: four killed. Not imported.', 80, 'The public record for this date.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'sinaloa-shooting'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
select c.observed_on, c.report_slug, c.focus_iso, c.focus_iso, 'country', c.source_url,
       'Country named by the source for this date. A city is added only when the source names one.'
from topic_context c
where c.focus_iso is not null
  and c.observed_on between date '2026-11-23' and date '2026-11-27'
on conflict (observed_on, report_slug, iso3, place_name) do nothing;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-23', 'palestine-battle-deaths', 'PSE', 'Jabalia', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'Named in the Jabalia strike. No city rate was imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-23', 'ukraine-battle-deaths', 'RUS', 'Perm', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'A refinery strike was reported in Perm Krai. No damage figure was imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-23', 'ukraine-battle-deaths', 'RUS', 'Novoshakhtinsk', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'A refinery strike was reported in Novoshakhtinsk. Not combined with Perm.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-23', 'colombia-villavicencio', 'COL', 'Villavicencio', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'The bomb was reported in Villavicencio. The injury count was not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-23', 'bogor-mine-flood', 'IDN', 'Bogor', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'The mine flood was reported in Bogor. The toll was not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-23', 'darfur-farmer-clashes', 'SDN', 'East Darfur', 'region', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_23', 'The clash was reported in East Darfur. The toll was not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-24', 'riyadh-tower-strike', 'SAU', 'Riyadh', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'The tower strike was reported in Riyadh. 11 injured was not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-24', 'ukraine-battle-deaths', 'UKR', 'Zaporizhzhia', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'The apartment strike was reported in Zaporizhzhia. Not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-24', 'niger-attacks', 'NER', 'Baroua', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_24', 'The patrol attack was reported in Baroua. Not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-25', 'ras-tanura', 'SAU', 'Ras Tanura', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'The refinery attack was reported at Ras Tanura. No damage figure was invented.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-25', 'palestine-battle-deaths', 'PSE', 'Al-Shati', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'The strike was reported at Al-Shati camp. Not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-25', 'hasakah-bombing', 'SYR', 'Hasakah', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'The bombing was reported in Hasakah. Not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-25', 'macys-parade-storm', 'USA', 'New York', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_25', 'The storm postponement was reported in New York. No damage total was imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-26', 'yemen-target-strikes', 'YEM', 'Sanaa', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'Strikes were reported in Sanaa. The target count was not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-26', 'niger-attacks', 'NER', 'Sanam', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'A separate attack was reported in Sanam. Not merged with Baroua.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-26', 'nigeria-niger-state', 'NGA', 'Niger State', 'region', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_26', 'The attack was reported in Niger State. Not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-27', 'sudan-battle-deaths', 'SDN', 'Ad-Damazin', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'The recapture was reported at Ad-Damazin. No toll was imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-27', 'uganda-congo-withdrawal', 'COD', 'Lubero', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'The withdrawal was reported at Lubero. No troop count was imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-27', 'bangladesh-clash', 'BGD', 'Fatullah', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'The clash was reported in Fatullah. Not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values ('2026-11-27', 'sinaloa-shooting', 'MEX', 'Mazatlán', 'city', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_27', 'The gunfight was reported in Mazatlán. Not imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

update topic_trends t
set days_on_record = c.n
from (
  select report_slug, observed_on,
         count(*) over (partition by report_slug order by observed_on) as n
  from topic_trends
) c
where t.report_slug = c.report_slug and t.observed_on = c.observed_on;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-23', 'homicide_rate_per_100k', 1990, 2024, 199, 4206, 10, 'https://ourworldindata.org/grapher/homicide-rate-unodc',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-23', 'calorie_supply', 1274, 2024, 192, 10605, 181, 'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-23', 'conflict_deaths', 1989, 2026, 197, 7486, 197, 'https://ourworldindata.org/grapher/deaths-in-armed-conflicts-by-country',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-23', 'gdp_per_capita', 1990, 2025, 198, 6959, 184, 'https://ourworldindata.org/grapher/gdp-per-capita-worldbank',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-23', 'alcohol_per_capita', 2000, 2020, 187, 3891, 185, 'https://ourworldindata.org/grapher/total-alcohol-consumption-per-capita-litres-of-pure-alcohol',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-23', 'temperature_anomaly', 1940, 2025, 193, 16598, 193, 'https://ourworldindata.org/grapher/annual-temperature-anomalies',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-23', 'earthquake_deaths', 1500, 2024, 115, 1678, 14, 'https://ourworldindata.org/grapher/earthquake-deaths',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-23', 'disaster_deaths', 1900, 2025, 218, 6425, 127, 'https://ourworldindata.org/grapher/natural-disasters-deaths',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-23', 'food_insecurity', 2015, 2024, 157, 1280, 135, 'https://ourworldindata.org/grapher/share-of-population-with-moderate-or-severe-food-insecurity',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-23', 'refugee_asylum', 1951, 2025, 194, 7670, 176, 'https://ourworldindata.org/grapher/refugee-population-by-country-or-territory-of-asylum',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-24', 'homicide_rate_per_100k', 1990, 2024, 199, 4206, 10, 'https://ourworldindata.org/grapher/homicide-rate-unodc',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-24', 'calorie_supply', 1274, 2024, 192, 10605, 181, 'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-24', 'conflict_deaths', 1989, 2026, 197, 7486, 197, 'https://ourworldindata.org/grapher/deaths-in-armed-conflicts-by-country',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-24', 'gdp_per_capita', 1990, 2025, 198, 6959, 184, 'https://ourworldindata.org/grapher/gdp-per-capita-worldbank',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-24', 'alcohol_per_capita', 2000, 2020, 187, 3891, 185, 'https://ourworldindata.org/grapher/total-alcohol-consumption-per-capita-litres-of-pure-alcohol',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-24', 'temperature_anomaly', 1940, 2025, 193, 16598, 193, 'https://ourworldindata.org/grapher/annual-temperature-anomalies',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-24', 'earthquake_deaths', 1500, 2024, 115, 1678, 14, 'https://ourworldindata.org/grapher/earthquake-deaths',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-24', 'disaster_deaths', 1900, 2025, 218, 6425, 127, 'https://ourworldindata.org/grapher/natural-disasters-deaths',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-24', 'food_insecurity', 2015, 2024, 157, 1280, 135, 'https://ourworldindata.org/grapher/share-of-population-with-moderate-or-severe-food-insecurity',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-24', 'refugee_asylum', 1951, 2025, 194, 7670, 176, 'https://ourworldindata.org/grapher/refugee-population-by-country-or-territory-of-asylum',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-26', 'homicide_rate_per_100k', 1990, 2024, 199, 4206, 10, 'https://ourworldindata.org/grapher/homicide-rate-unodc',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-26', 'calorie_supply', 1274, 2024, 192, 10605, 181, 'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-26', 'conflict_deaths', 1989, 2026, 197, 7486, 197, 'https://ourworldindata.org/grapher/deaths-in-armed-conflicts-by-country',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-26', 'gdp_per_capita', 1990, 2025, 198, 6959, 184, 'https://ourworldindata.org/grapher/gdp-per-capita-worldbank',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-26', 'alcohol_per_capita', 2000, 2020, 187, 3891, 185, 'https://ourworldindata.org/grapher/total-alcohol-consumption-per-capita-litres-of-pure-alcohol',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-26', 'temperature_anomaly', 1940, 2025, 193, 16598, 193, 'https://ourworldindata.org/grapher/annual-temperature-anomalies',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-26', 'earthquake_deaths', 1500, 2024, 115, 1678, 14, 'https://ourworldindata.org/grapher/earthquake-deaths',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-26', 'disaster_deaths', 1900, 2025, 218, 6425, 127, 'https://ourworldindata.org/grapher/natural-disasters-deaths',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-26', 'food_insecurity', 2015, 2024, 157, 1280, 135, 'https://ourworldindata.org/grapher/share-of-population-with-moderate-or-severe-food-insecurity',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-26', 'refugee_asylum', 1951, 2025, 194, 7670, 176, 'https://ourworldindata.org/grapher/refugee-population-by-country-or-territory-of-asylum',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-27', 'homicide_rate_per_100k', 1990, 2024, 199, 4206, 10, 'https://ourworldindata.org/grapher/homicide-rate-unodc',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-27', 'calorie_supply', 1274, 2024, 192, 10605, 181, 'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-27', 'conflict_deaths', 1989, 2026, 197, 7486, 197, 'https://ourworldindata.org/grapher/deaths-in-armed-conflicts-by-country',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-27', 'gdp_per_capita', 1990, 2025, 198, 6959, 184, 'https://ourworldindata.org/grapher/gdp-per-capita-worldbank',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-27', 'alcohol_per_capita', 2000, 2020, 187, 3891, 185, 'https://ourworldindata.org/grapher/total-alcohol-consumption-per-capita-litres-of-pure-alcohol',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-27', 'temperature_anomaly', 1940, 2025, 193, 16598, 193, 'https://ourworldindata.org/grapher/annual-temperature-anomalies',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-27', 'earthquake_deaths', 1500, 2024, 115, 1678, 14, 'https://ourworldindata.org/grapher/earthquake-deaths',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-27', 'disaster_deaths', 1900, 2025, 218, 6425, 127, 'https://ourworldindata.org/grapher/natural-disasters-deaths',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-27', 'food_insecurity', 2015, 2024, 157, 1280, 135, 'https://ourworldindata.org/grapher/share-of-population-with-moderate-or-severe-food-insecurity',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-11-27', 'refugee_asylum', 1951, 2025, 194, 7670, 176, 'https://ourworldindata.org/grapher/refugee-population-by-country-or-territory-of-asylum',
  'Checked while filling this date. Coverage unchanged. No cell was invented.')
on conflict (observed_on, series_code) do nothing;
insert into country_trends (series_code, iso3, latest_year, latest_value, prior_year, prior_value, delta, observed_on)
values
('homicide_rate_per_100k','COL',2023,24.91,2022,24.95,-0.03999999999999915,date '2026-11-23'),
('calorie_supply','COL',2024,3095.67,2023,3126,-30.329999999999927,date '2026-11-23'),
('conflict_deaths','COL',2026,537,2025,942,-405,date '2026-11-23'),
('gdp_per_capita','COL',2025,18778,2024,18481,297,date '2026-11-23'),
('alcohol_per_capita','COL',2020,4.24,2019,4.92,-0.6799999999999997,date '2026-11-23'),
('temperature_anomaly','COL',2025,0.48,2024,1.19,-0.71,date '2026-11-23'),
('earthquake_deaths','COL',2024,1,2023,2,-1,date '2026-11-23'),
('disaster_deaths','COL',2025,162,2024,35,127,date '2026-11-23'),
('food_insecurity','COL',2024,28.0,2023,28.9,-0.8999999999999986,date '2026-11-23'),
('refugee_asylum','COL',2025,1464.0,2024,1306.0,158.0,date '2026-11-23'),
('homicide_rate_per_100k','IDN',2022,0.3,2004,0.62,-0.32,date '2026-11-23'),
('calorie_supply','IDN',2024,2904.16,2023,2900,4.1599999999998545,date '2026-11-23'),
('conflict_deaths','IDN',2026,71,2025,104,-33,date '2026-11-23'),
('gdp_per_capita','IDN',2025,15091,2024,14470,621,date '2026-11-23'),
('alcohol_per_capita','IDN',2020,0.07,2019,0.11,-0.039999999999999994,date '2026-11-23'),
('temperature_anomaly','IDN',2025,0.37,2024,0.88,-0.51,date '2026-11-23'),
('earthquake_deaths','IDN',2024,4,2023,6,-2,date '2026-11-23'),
('disaster_deaths','IDN',2025,1509,2024,290,1219,date '2026-11-23'),
('food_insecurity','IDN',2024,4.2,2023,4.5,-0.2999999999999998,date '2026-11-23'),
('refugee_asylum','IDN',2025,7374.0,2024,7799.0,-425.0,date '2026-11-23'),
('homicide_rate_per_100k','PSE',2022,0.62,2021,0.66,-0.040000000000000036,date '2026-11-23'),
('conflict_deaths','PSE',2026,1157,2025,14505,-13348,date '2026-11-23'),
('gdp_per_capita','PSE',2025,4272,2024,4190,82,date '2026-11-23'),
('temperature_anomaly','PSE',2025,0.95,2024,1.04,-0.09000000000000008,date '2026-11-23'),
('disaster_deaths','PSE',2025,18,2022,4,14,date '2026-11-23'),
('food_insecurity','PSE',2022,27.4,2021,28.1,-0.7000000000000028,date '2026-11-23'),
('calorie_supply','SDN',2024,2321.41,2023,2246.1294,75.28060000000005,date '2026-11-23'),
('conflict_deaths','SDN',2026,4062,2025,75164,-71102,date '2026-11-23'),
('gdp_per_capita','SDN',2025,1873,2024,1861,12,date '2026-11-23'),
('alcohol_per_capita','SDN',2020,0.01,2019,0,0.01,date '2026-11-23'),
('temperature_anomaly','SDN',2025,0.58,2024,0.58,0.0,date '2026-11-23'),
('earthquake_deaths','SDN',1993,2,null,null,null,date '2026-11-23'),
('disaster_deaths','SDN',2025,432,2024,132,300,date '2026-11-23'),
('refugee_asylum','SDN',2025,809816.0,2024,793395.0,16421.0,date '2026-11-23'),
('homicide_rate_per_100k','UKR',2021,3.78,2020,3.8,-0.020000000000000018,date '2026-11-23'),
('calorie_supply','UKR',2024,2714.5898,2023,2785,-70.4101999999998,date '2026-11-23'),
('conflict_deaths','UKR',2026,64006,2025,90345,-26339,date '2026-11-23'),
('gdp_per_capita','UKR',2025,16155,2024,16371,-216,date '2026-11-23'),
('alcohol_per_capita','UKR',2020,9.24,2019,8.7,0.5400000000000009,date '2026-11-23'),
('temperature_anomaly','UKR',2025,1.31,2024,2.39,-1.08,date '2026-11-23'),
('earthquake_deaths','UKR',1927,11,null,null,null,date '2026-11-23'),
('disaster_deaths','UKR',2025,9,2023,12,-3,date '2026-11-23'),
('food_insecurity','UKR',2024,32.0,2023,32.5,-0.5,date '2026-11-23'),
('refugee_asylum','UKR',2025,2370.0,2024,2389.0,-19.0,date '2026-11-23'),
('homicide_rate_per_100k','GBR',2021,1.12,2020,0.95,0.17000000000000015,date '2026-11-24'),
('calorie_supply','GBR',2024,3466.3801,2023,3434,32.38009999999986,date '2026-11-24'),
('conflict_deaths','GBR',2026,0,2025,0,0,date '2026-11-24'),
('gdp_per_capita','GBR',2025,53993,2024,53412,581,date '2026-11-24'),
('alcohol_per_capita','GBR',2020,10.73,2019,10.82,-0.08999999999999986,date '2026-11-24'),
('temperature_anomaly','GBR',2025,0.94,2024,0.67,0.2699999999999999,date '2026-11-24'),
('disaster_deaths','GBR',2025,1687,2024,578,1109,date '2026-11-24'),
('food_insecurity','GBR',2024,7.4,2023,6.9,0.5,date '2026-11-24'),
('refugee_asylum','GBR',2025,581072.0,2024,515677.0,65395.0,date '2026-11-24'),
('homicide_rate_per_100k','NER',2012,4.42,2011,4.84,-0.41999999999999993,date '2026-11-24'),
('calorie_supply','NER',2024,2697.2893,2023,2654,43.28929999999991,date '2026-11-24'),
('conflict_deaths','NER',2026,850,2025,1111,-261,date '2026-11-24'),
('gdp_per_capita','NER',2025,1860,2024,1795,65,date '2026-11-24'),
('alcohol_per_capita','NER',2020,0.13,2019,0.13,0.0,date '2026-11-24'),
('temperature_anomaly','NER',2025,0.89,2024,0.6,0.29000000000000004,date '2026-11-24'),
('disaster_deaths','NER',2025,110,2024,396,-286,date '2026-11-24'),
('food_insecurity','NER',2024,50.3,2023,50.9,-0.6000000000000014,date '2026-11-24'),
('refugee_asylum','NER',2025,385986.0,2024,369836.0,16150.0,date '2026-11-24'),
('homicide_rate_per_100k','PSE',2022,0.62,2021,0.66,-0.040000000000000036,date '2026-11-24'),
('conflict_deaths','PSE',2026,1157,2025,14505,-13348,date '2026-11-24'),
('gdp_per_capita','PSE',2025,4272,2024,4190,82,date '2026-11-24'),
('temperature_anomaly','PSE',2025,0.95,2024,1.04,-0.09000000000000008,date '2026-11-24'),
('disaster_deaths','PSE',2025,18,2022,4,14,date '2026-11-24'),
('food_insecurity','PSE',2022,27.4,2021,28.1,-0.7000000000000028,date '2026-11-24'),
('homicide_rate_per_100k','SAU',2019,0.94,2018,0.74,0.19999999999999996,date '2026-11-24'),
('calorie_supply','SAU',2024,3618.5613,2023,3659,-40.43870000000015,date '2026-11-24'),
('conflict_deaths','SAU',2026,30,2025,5,25,date '2026-11-24'),
('gdp_per_capita','SAU',2025,63051,2024,63194,-143,date '2026-11-24'),
('alcohol_per_capita','SAU',2020,0,2019,0,0,date '2026-11-24'),
('temperature_anomaly','SAU',2025,0.57,2024,1.16,-0.59,date '2026-11-24'),
('disaster_deaths','SAU',2024,1301,2020,3,1298,date '2026-11-24'),
('refugee_asylum','SAU',2025,448.0,2024,448.0,0.0,date '2026-11-24'),
('homicide_rate_per_100k','UKR',2021,3.78,2020,3.8,-0.020000000000000018,date '2026-11-24'),
('calorie_supply','UKR',2024,2714.5898,2023,2785,-70.4101999999998,date '2026-11-24'),
('conflict_deaths','UKR',2026,64006,2025,90345,-26339,date '2026-11-24'),
('gdp_per_capita','UKR',2025,16155,2024,16371,-216,date '2026-11-24'),
('alcohol_per_capita','UKR',2020,9.24,2019,8.7,0.5400000000000009,date '2026-11-24'),
('temperature_anomaly','UKR',2025,1.31,2024,2.39,-1.08,date '2026-11-24'),
('earthquake_deaths','UKR',1927,11,null,null,null,date '2026-11-24'),
('disaster_deaths','UKR',2025,9,2023,12,-3,date '2026-11-24'),
('food_insecurity','UKR',2024,32.0,2023,32.5,-0.5,date '2026-11-24'),
('refugee_asylum','UKR',2025,2370.0,2024,2389.0,-19.0,date '2026-11-24'),
('homicide_rate_per_100k','COL',2023,24.91,2022,24.95,-0.03999999999999915,date '2026-11-25'),
('calorie_supply','COL',2024,3095.67,2023,3126,-30.329999999999927,date '2026-11-25'),
('conflict_deaths','COL',2026,537,2025,942,-405,date '2026-11-25'),
('gdp_per_capita','COL',2025,18778,2024,18481,297,date '2026-11-25'),
('alcohol_per_capita','COL',2020,4.24,2019,4.92,-0.6799999999999997,date '2026-11-25'),
('temperature_anomaly','COL',2025,0.48,2024,1.19,-0.71,date '2026-11-25'),
('earthquake_deaths','COL',2024,1,2023,2,-1,date '2026-11-25'),
('disaster_deaths','COL',2025,162,2024,35,127,date '2026-11-25'),
('food_insecurity','COL',2024,28.0,2023,28.9,-0.8999999999999986,date '2026-11-25'),
('refugee_asylum','COL',2025,1464.0,2024,1306.0,158.0,date '2026-11-25'),
('homicide_rate_per_100k','PSE',2022,0.62,2021,0.66,-0.040000000000000036,date '2026-11-25'),
('conflict_deaths','PSE',2026,1157,2025,14505,-13348,date '2026-11-25'),
('gdp_per_capita','PSE',2025,4272,2024,4190,82,date '2026-11-25'),
('temperature_anomaly','PSE',2025,0.95,2024,1.04,-0.09000000000000008,date '2026-11-25'),
('disaster_deaths','PSE',2025,18,2022,4,14,date '2026-11-25'),
('food_insecurity','PSE',2022,27.4,2021,28.1,-0.7000000000000028,date '2026-11-25'),
('homicide_rate_per_100k','SAU',2019,0.94,2018,0.74,0.19999999999999996,date '2026-11-25'),
('calorie_supply','SAU',2024,3618.5613,2023,3659,-40.43870000000015,date '2026-11-25'),
('conflict_deaths','SAU',2026,30,2025,5,25,date '2026-11-25'),
('gdp_per_capita','SAU',2025,63051,2024,63194,-143,date '2026-11-25'),
('alcohol_per_capita','SAU',2020,0,2019,0,0,date '2026-11-25'),
('temperature_anomaly','SAU',2025,0.57,2024,1.16,-0.59,date '2026-11-25'),
('disaster_deaths','SAU',2024,1301,2020,3,1298,date '2026-11-25'),
('refugee_asylum','SAU',2025,448.0,2024,448.0,0.0,date '2026-11-25'),
('homicide_rate_per_100k','SYR',2010,2.06,2009,2.17,-0.10999999999999988,date '2026-11-25'),
('calorie_supply','SYR',2024,2212.9802,2023,2259,-46.01980000000003,date '2026-11-25'),
('conflict_deaths','SYR',2026,120,2025,3444,-3324,date '2026-11-25'),
('gdp_per_capita','SYR',2022,4579,2021,4765,-186,date '2026-11-25'),
('alcohol_per_capita','SYR',2020,0.09,2019,0.2,-0.11000000000000001,date '2026-11-25'),
('temperature_anomaly','SYR',2025,1.28,2024,1.5,-0.21999999999999997,date '2026-11-25'),
('earthquake_deaths','SYR',2024,2,1796,1500,-1498,date '2026-11-25'),
('disaster_deaths','SYR',2025,0,2024,0,0,date '2026-11-25'),
('refugee_asylum','SYR',2025,9885.0,2024,11635.0,-1750.0,date '2026-11-25'),
('homicide_rate_per_100k','USA',2023,5.76,2022,6.51,-0.75,date '2026-11-25'),
('calorie_supply','USA',2024,3949.73,2023,3947,2.730000000000018,date '2026-11-25'),
('conflict_deaths','USA',2026,0,2025,0,0,date '2026-11-25'),
('gdp_per_capita','USA',2025,76931,2024,75698,1233,date '2026-11-25'),
('alcohol_per_capita','USA',2020,9.9,2019,9.57,0.33000000000000007,date '2026-11-25'),
('temperature_anomaly','USA',2025,0.83,2024,1.12,-0.29000000000000015,date '2026-11-25'),
('earthquake_deaths','USA',2023,1,2022,2,-1,date '2026-11-25'),
('disaster_deaths','USA',2025,463,2024,1464,-1001,date '2026-11-25'),
('food_insecurity','USA',2024,10.7,2023,10.4,0.29999999999999893,date '2026-11-25'),
('refugee_asylum','USA',2025,457647.0,2024,435333.0,22314.0,date '2026-11-25'),
('homicide_rate_per_100k','IRN',2014,2.38,2013,2.53,-0.1499999999999999,date '2026-11-26'),
('calorie_supply','IRN',2024,2863.8604,2023,2875,-11.139599999999973,date '2026-11-26'),
('conflict_deaths','IRN',2026,3651,2025,1243,2408,date '2026-11-26'),
('gdp_per_capita','IRN',2025,16833,2024,17484,-651,date '2026-11-26'),
('alcohol_per_capita','IRN',2020,0.51,2019,0.7,-0.18999999999999995,date '2026-11-26'),
('temperature_anomaly','IRN',2025,1.37,2024,1.11,0.26,date '2026-11-26'),
('earthquake_deaths','IRN',2024,4,2023,3,1,date '2026-11-26'),
('disaster_deaths','IRN',2025,16,2024,48,-32,date '2026-11-26'),
('food_insecurity','IRN',2024,37.7,2023,38.8,-1.0999999999999943,date '2026-11-26'),
('refugee_asylum','IRN',2025,770514.0,2024,3489257.0,-2718743.0,date '2026-11-26'),
('homicide_rate_per_100k','KWT',2020,0.25,2019,0.36,-0.10999999999999999,date '2026-11-26'),
('calorie_supply','KWT',2024,3266.5813,2023,3135,131.58129999999983,date '2026-11-26'),
('conflict_deaths','KWT',2026,15,2025,0,15,date '2026-11-26'),
('gdp_per_capita','KWT',2025,48253,2024,46664,1589,date '2026-11-26'),
('alcohol_per_capita','KWT',2020,0,2019,0,0,date '2026-11-26'),
('temperature_anomaly','KWT',2025,0.53,2024,0.83,-0.29999999999999993,date '2026-11-26'),
('disaster_deaths','KWT',2018,1,1997,2,-1,date '2026-11-26'),
('food_insecurity','KWT',2024,9.4,2023,8.4,1.0,date '2026-11-26'),
('refugee_asylum','KWT',2025,386.0,2024,488.0,-102.0,date '2026-11-26'),
('homicide_rate_per_100k','NER',2012,4.42,2011,4.84,-0.41999999999999993,date '2026-11-26'),
('calorie_supply','NER',2024,2697.2893,2023,2654,43.28929999999991,date '2026-11-26'),
('conflict_deaths','NER',2026,850,2025,1111,-261,date '2026-11-26'),
('gdp_per_capita','NER',2025,1860,2024,1795,65,date '2026-11-26'),
('alcohol_per_capita','NER',2020,0.13,2019,0.13,0.0,date '2026-11-26'),
('temperature_anomaly','NER',2025,0.89,2024,0.6,0.29000000000000004,date '2026-11-26'),
('disaster_deaths','NER',2025,110,2024,396,-286,date '2026-11-26'),
('food_insecurity','NER',2024,50.3,2023,50.9,-0.6000000000000014,date '2026-11-26'),
('refugee_asylum','NER',2025,385986.0,2024,369836.0,16150.0,date '2026-11-26'),
('homicide_rate_per_100k','NGA',2023,15.75,2019,21.1,-5.350000000000001,date '2026-11-26'),
('calorie_supply','NGA',2024,2442.76,2023,2470,-27.23999999999978,date '2026-11-26'),
('conflict_deaths','NGA',2026,3048,2025,4021,-973,date '2026-11-26'),
('gdp_per_capita','NGA',2025,8145,2024,7994,151,date '2026-11-26'),
('alcohol_per_capita','NGA',2020,3.78,2019,4.21,-0.43000000000000016,date '2026-11-26'),
('temperature_anomaly','NGA',2025,0.72,2024,0.7,0.020000000000000018,date '2026-11-26'),
('disaster_deaths','NGA',2025,1390,2024,359,1031,date '2026-11-26'),
('food_insecurity','NGA',2024,76.5,2023,74.8,1.7000000000000028,date '2026-11-26'),
('refugee_asylum','NGA',2025,123848.0,2024,96387.0,27461.0,date '2026-11-26'),
('homicide_rate_per_100k','YEM',2013,5.81,2012,5.68,0.1299999999999999,date '2026-11-26'),
('calorie_supply','YEM',2024,1700.6495,2023,1810,-109.35050000000001,date '2026-11-26'),
('conflict_deaths','YEM',2026,4882,2025,1717,3165,date '2026-11-26'),
('alcohol_per_capita','YEM',2020,0.04,2019,0.03,0.010000000000000002,date '2026-11-26'),
('temperature_anomaly','YEM',2025,0.54,2024,1.42,-0.8799999999999999,date '2026-11-26'),
('earthquake_deaths','YEM',1991,11,1982,2800,-2789,date '2026-11-26'),
('disaster_deaths','YEM',2025,82,2024,342,-260,date '2026-11-26'),
('food_insecurity','YEM',2024,74.4,2023,73.0,1.4000000000000057,date '2026-11-26'),
('refugee_asylum','YEM',2025,49107.0,2024,46827.0,2280.0,date '2026-11-26'),
('homicide_rate_per_100k','BGD',2018,2.34,2017,2.19,0.1499999999999999,date '2026-11-27'),
('calorie_supply','BGD',2024,2633.47,2023,2587,46.4699999999998,date '2026-11-27'),
('conflict_deaths','BGD',2026,0,2025,0,0,date '2026-11-27'),
('gdp_per_capita','BGD',2025,8676,2024,8486,190,date '2026-11-27'),
('alcohol_per_capita','BGD',2020,0.09,2019,0,0.09,date '2026-11-27'),
('temperature_anomaly','BGD',2025,0.5,2024,0.64,-0.14,date '2026-11-27'),
('earthquake_deaths','BGD',2003,2,1999,6,-4,date '2026-11-27'),
('disaster_deaths','BGD',2025,28,2024,124,-96,date '2026-11-27'),
('food_insecurity','BGD',2024,26.2,2023,26.0,0.1999999999999993,date '2026-11-27'),
('refugee_asylum','BGD',2025,1178038.0,2024,1005602.0,172436.0,date '2026-11-27'),
('calorie_supply','COD',2024,2076.69,2023,2014,62.690000000000055,date '2026-11-27'),
('conflict_deaths','COD',2026,2374,2025,8860,-6486,date '2026-11-27'),
('gdp_per_capita','COD',2025,1640,2024,1601,39,date '2026-11-27'),
('alcohol_per_capita','COD',2020,1.92,2019,2.12,-0.20000000000000018,date '2026-11-27'),
('temperature_anomaly','COD',2025,0.79,2024,1.47,-0.6799999999999999,date '2026-11-27'),
('disaster_deaths','COD',2025,374,2024,399,-25,date '2026-11-27'),
('food_insecurity','COD',2024,81.7,2023,81.5,0.20000000000000284,date '2026-11-27'),
('refugee_asylum','COD',2025,503732.0,2024,517404.0,-13672.0,date '2026-11-27'),
('homicide_rate_per_100k','IDN',2022,0.3,2004,0.62,-0.32,date '2026-11-27'),
('calorie_supply','IDN',2024,2904.16,2023,2900,4.1599999999998545,date '2026-11-27'),
('conflict_deaths','IDN',2026,71,2025,104,-33,date '2026-11-27'),
('gdp_per_capita','IDN',2025,15091,2024,14470,621,date '2026-11-27'),
('alcohol_per_capita','IDN',2020,0.07,2019,0.11,-0.039999999999999994,date '2026-11-27'),
('temperature_anomaly','IDN',2025,0.37,2024,0.88,-0.51,date '2026-11-27'),
('earthquake_deaths','IDN',2024,4,2023,6,-2,date '2026-11-27'),
('disaster_deaths','IDN',2025,1509,2024,290,1219,date '2026-11-27'),
('food_insecurity','IDN',2024,4.2,2023,4.5,-0.2999999999999998,date '2026-11-27'),
('refugee_asylum','IDN',2025,7374.0,2024,7799.0,-425.0,date '2026-11-27'),
('homicide_rate_per_100k','MEX',2023,24.86,2022,25.88,-1.0199999999999996,date '2026-11-27'),
('calorie_supply','MEX',2024,3308.5803,2023,3304,4.580300000000079,date '2026-11-27'),
('conflict_deaths','MEX',2026,1115,2025,7833,-6718,date '2026-11-27'),
('gdp_per_capita','MEX',2025,21911,2024,21970,-59,date '2026-11-27'),
('alcohol_per_capita','MEX',2020,4.79,2019,5.72,-0.9299999999999997,date '2026-11-27'),
('temperature_anomaly','MEX',2025,0.82,2024,1.09,-0.27000000000000013,date '2026-11-27'),
('earthquake_deaths','MEX',2022,5,2021,3,2,date '2026-11-27'),
('disaster_deaths','MEX',2025,109,2024,216,-107,date '2026-11-27'),
('food_insecurity','MEX',2024,16.5,2023,17.9,-1.3999999999999986,date '2026-11-27'),
('refugee_asylum','MEX',2025,152002.0,2024,150836.0,1166.0,date '2026-11-27'),
('calorie_supply','SDN',2024,2321.41,2023,2246.1294,75.28060000000005,date '2026-11-27'),
('conflict_deaths','SDN',2026,4062,2025,75164,-71102,date '2026-11-27'),
('gdp_per_capita','SDN',2025,1873,2024,1861,12,date '2026-11-27'),
('alcohol_per_capita','SDN',2020,0.01,2019,0,0.01,date '2026-11-27'),
('temperature_anomaly','SDN',2025,0.58,2024,0.58,0.0,date '2026-11-27'),
('earthquake_deaths','SDN',1993,2,null,null,null,date '2026-11-27'),
('disaster_deaths','SDN',2025,432,2024,132,300,date '2026-11-27'),
('refugee_asylum','SDN',2025,809816.0,2024,793395.0,16421.0,date '2026-11-27')
on conflict (series_code, iso3, observed_on) do update set latest_year = excluded.latest_year, latest_value = excluded.latest_value, prior_year = excluded.prior_year, prior_value = excluded.prior_value, delta = excluded.delta;

update run_reports
set gaps = gaps || ' 23, 24, 26 and 27 November were missing and are now recorded. 25 November was raised to a full news day. Incident counts were not imported.'
where observed_on = date '2026-12-05';