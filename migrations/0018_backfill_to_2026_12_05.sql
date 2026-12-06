-- Backfill 30 November through 5 December 2026. Event counts stay citations.
-- Disaster deaths are the one new country-year table. The Nepal flood toll was not written into it.

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-11-30', 'Spain election', null, 'Anadolu Agency', 'https://www.aa.com.tr/en/world/morning-briefing-nov-30-2026/4142481', 'rejected', 'Seat counts are an election result, not a country-year table. They were not imported.')
on conflict (observed_on, topic, source_url) do update set decision = excluded.decision, series_code = excluded.series_code, reason = excluded.reason;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('spain-election', 'Spain''s right won a parliamentary majority.', 'The Popular Party and Vox together passed the majority line in provisional results. That is an election count, not a population series.', 'Spain', 'politics', 'landmark', 100, 86, '2026-11-30', 'ESP', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-30', 'Spain''s right-wing parties win a majority', 'politics', 'Anadolu reports provisional results after 99.97% counted: PP 132 seats, PSOE 116, Vox 52. Combined, PP and Vox have 184 seats in the 350-seat Congress. The seats were not imported.', 'Spain election 30 November 2026', 100, 'https://www.aa.com.tr/en/world/morning-briefing-nov-30-2026/4142481', 'spain-election', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-30', 'spain-election', 'Spain', '184 seats', false, null, 'https://www.aa.com.tr/en/world/morning-briefing-nov-30-2026/4142481', 'Provisional Interior Ministry figures via Anadolu. Not written into a warehouse series.', 'ESP', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-30', 'spain-election', 'Spain', 1, 1, 1, 'Provisional Interior Ministry figures via Anadolu. Not written into a warehouse series.', 'Anadolu''s provisional count gives PP and Vox 184 seats, eight above the 176 needed. The count was not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-30', 'spain-election', 100, 'Anadolu reports provisional results after 99.97% counted: PP 132 seats, PSOE 116, Vox 52. Combined, PP and Vox have 184 seats in the 350-seat Congress. The seats were not imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Spain''s right-wing parties win a majority', 'https://www.aa.com.tr/en/world/morning-briefing-nov-30-2026/4142481', null, '2026-11-30', 'Anadolu''s provisional count gives PP and Vox 184 seats, eight above the 176 needed. The count was not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'spain-election'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

update reports set priority = 98, as_of = '2026-11-30', focus_iso = 'PSE', updated_at = now() where slug = 'palestine-battle-deaths';

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-30', 'Gaza civil defence reports a woman, a child, and a teenager killed', 'conflict', 'Wikipedia''s day record, citing AFP via France 24, says shelling in Khan Yunis killed a woman and her three-year-old daughter, and a drone strike in Az-Zawayda killed a 14-year-old. Those deaths were not added to the battle-death series.', 'Gaza Khan Yunis 30 November 2026', 98, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30', 'palestine-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-30', 'palestine-battle-deaths', 'Gaza', 'Incident', false, 'conflict_deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30', 'The day''s deaths are an incident. The annual battle-death series was not changed.', 'PSE', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-30', 'palestine-battle-deaths', 'Gaza', 3, 3, 1, 'The day''s deaths are an incident. The annual battle-death series was not changed.', 'The portal cites AFP via France 24 for two separate strikes. Neither toll was written into the 2026 cell.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-30', 'palestine-battle-deaths', 98, 'Wikipedia''s day record, citing AFP via France 24, says shelling in Khan Yunis killed a woman and her three-year-old daughter, and a drone strike in Az-Zawayda killed a 14-year-old. Those deaths were not added to the battle-death series.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Gaza civil defence reports a woman, a child, and a teenager killed', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30', null, '2026-11-30', 'The portal cites AFP via France 24 for two separate strikes. Neither toll was written into the 2026 cell.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'palestine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('houthi-asir-attack', 'A Houthi missile killed soldiers in Asir.', 'The day''s record cites 60 soldiers killed and more than 150 injured. That toll was not imported.', 'Asir', 'conflict', 'swords', 96, 70, '2026-11-30', 'SAU', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-30', 'Houthi missile strike in Asir', 'conflict', 'The Wikipedia day record, citing AFP via France 24, says a Houthi missile attack on a Yemeni military unit in Asir killed 60 soldiers and injured more than 150. The toll was not imported.', 'Houthi Asir 30 November 2026', 96, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30', 'houthi-asir-attack', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-30', 'houthi-asir-attack', 'Saudi Arabia', '60 reported', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30', 'One attack''s reported toll. Not a country-year table.', 'SAU', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-30', 'houthi-asir-attack', 'Saudi Arabia', 1, 1, 1, 'One attack''s reported toll. Not a country-year table.', 'AFP via France 24, as carried on the day''s record: 60 killed and more than 150 injured. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-30', 'houthi-asir-attack', 96, 'The Wikipedia day record, citing AFP via France 24, says a Houthi missile attack on a Yemeni military unit in Asir killed 60 soldiers and injured more than 150. The toll was not imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Houthi missile strike in Asir', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30', null, '2026-11-30', 'AFP via France 24, as carried on the day''s record: 60 killed and more than 150 injured. Not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'houthi-asir-attack'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('duterte-icc-trial', 'The ICC opened its trial of Rodrigo Duterte.', 'The court is hearing three counts of crimes against humanity. The case is not a homicide-rate cell.', 'Duterte', 'politics', 'scale', 94, 80, '2026-11-30', 'PHL', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-30', 'ICC trial of Rodrigo Duterte opens', 'politics', 'The day''s record, citing AFP via ABS-CBN, says the ICC began the trial of former Philippine president Rodrigo Duterte on three counts of crimes against humanity. No homicide-rate cell was changed.', 'Duterte ICC trial 30 November 2026', 94, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30', 'duterte-icc-trial', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-30', 'duterte-icc-trial', 'Philippines', 'Trial opened', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30', 'A court proceeding. The homicide series was not used as a substitute.', 'PHL', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-30', 'duterte-icc-trial', 'Philippines', 1, 1, 1, 'A court proceeding. The homicide series was not used as a substitute.', 'AFP via ABS-CBN, on the day''s record: the trial opened on three counts. No rate was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-30', 'duterte-icc-trial', 94, 'The day''s record, citing AFP via ABS-CBN, says the ICC began the trial of former Philippine president Rodrigo Duterte on three counts of crimes against humanity. No homicide-rate cell was changed.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'ICC trial of Rodrigo Duterte opens', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30', null, '2026-11-30', 'AFP via ABS-CBN, on the day''s record: the trial opened on three counts. No rate was imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'duterte-icc-trial'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('alaska-earthquake', 'A magnitude 7.4 earthquake struck off the Aleutians.', 'Anadolu, citing USGS, reported a tsunami warning. The magnitude was not written into the earthquake-deaths series.', 'Alaska', 'hazard', 'globe', 92, 84, '2026-11-30', 'USA', 2025, '{earthquake_deaths}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-11-30', 'Magnitude 7.4 earthquake off the Aleutian Islands', 'hazard', 'Anadolu says USGS recorded a magnitude 7.4 earthquake off Alaska''s Aleutian Islands and that a tsunami warning covered coasts within 300 km of the epicenter. The event is not a row in the EM-DAT death series.', 'Alaska earthquake 30 November 2026', 92, 'https://www.aa.com.tr/en/world/morning-briefing-nov-30-2026/4142481', 'alaska-earthquake', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-11-30', 'alaska-earthquake', 'United States', 'M7.4', false, 'earthquake_deaths', 'https://www.aa.com.tr/en/world/morning-briefing-nov-30-2026/4142481', 'Earthquake deaths are the related annual table. This event was not added. The series has no 2026 row.', 'USA', 2025)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-11-30', 'alaska-earthquake', 'United States', 1, 1, 1, 'Earthquake deaths are the related annual table. This event was not added. The series has no 2026 row.', 'Anadolu cites USGS for magnitude 7.4 and a tsunami warning within 300 km. EM-DAT earthquake deaths were not changed.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-11-30', 'alaska-earthquake', 92, 'Anadolu says USGS recorded a magnitude 7.4 earthquake off Alaska''s Aleutian Islands and that a tsunami warning covered coasts within 300 km of the epicenter. The event is not a row in the EM-DAT death series.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Magnitude 7.4 earthquake off the Aleutian Islands', 'https://www.aa.com.tr/en/world/morning-briefing-nov-30-2026/4142481', null, '2026-11-30', 'Anadolu cites USGS for magnitude 7.4 and a tsunami warning within 300 km. EM-DAT earthquake deaths were not changed.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'alaska-earthquake'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-12-01', 'Strait of Hormuz mines', null, 'Reuters, via the day''s record', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_1', 'rejected', 'Three tankers hitting mines is an incident report. It is not a shipping or conflict country-year table.')
on conflict (observed_on, topic, source_url) do update set decision = excluded.decision, series_code = excluded.series_code, reason = excluded.reason;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('hormuz-mines', 'Iran says three tankers hit mines in the Strait of Hormuz.', 'The IRGC report is an incident. It was not written into a series.', 'Hormuz', 'conflict', 'swords', 100, 78, '2026-12-01', 'IRN', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-01', 'Three tankers reported to have hit mines in Hormuz', 'conflict', 'The day''s record, citing Reuters, says Iran''s IRGC reported that three tankers hit naval mines in the Strait of Hormuz. The count of ships was not imported.', 'Hormuz mines 1 December 2026', 100, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_1', 'hormuz-mines', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-01', 'hormuz-mines', 'Iran', '3 tankers', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_1', 'An incident report. No maritime series was created from it.', 'IRN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-01', 'hormuz-mines', 'Iran', 1, 1, 1, 'An incident report. No maritime series was created from it.', 'Reuters, via the day''s record: the IRGC said three tankers hit mines. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-01', 'hormuz-mines', 100, 'The day''s record, citing Reuters, says Iran''s IRGC reported that three tankers hit naval mines in the Strait of Hormuz. The count of ships was not imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Three tankers reported to have hit mines in Hormuz', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_1', null, '2026-12-01', 'Reuters, via the day''s record: the IRGC said three tankers hit mines. Not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'hormuz-mines'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

update reports set priority = 98, as_of = '2026-12-01', focus_iso = 'UKR', updated_at = now() where slug = 'ukraine-battle-deaths';

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-01', 'Russian strikes on Kyiv reported with differing tolls', 'conflict', 'The day''s Wikipedia record, citing AP, says at least six people were killed and about 27 wounded. Just Security''s roundup says Ukrainian authorities reported five killed and more than 20 wounded. The two counts were not merged and were not imported.', 'Kyiv strikes 1 December 2026', 98, 'https://www.justsecurity.org/166351/early-edition-december-1-2026/', 'ukraine-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-01', 'ukraine-battle-deaths', 'Ukraine', 'Counts disagree', false, 'conflict_deaths', 'https://www.justsecurity.org/166351/early-edition-december-1-2026/', 'Five or six deaths were reported for the strike. Neither number was written into battle deaths.', 'UKR', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-01', 'ukraine-battle-deaths', 'Ukraine', 2, 1, 1, 'Five or six deaths were reported for the strike. Neither number was written into battle deaths.', 'AP, via the day''s record, says at least six killed. Just Security says five killed and more than 20 wounded. Both stay citations.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-01', 'ukraine-battle-deaths', 98, 'The day''s Wikipedia record, citing AP, says at least six people were killed and about 27 wounded. Just Security''s roundup says Ukrainian authorities reported five killed and more than 20 wounded. The two counts were not merged and were not imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Russian strikes on Kyiv reported with differing tolls', 'https://www.justsecurity.org/166351/early-edition-december-1-2026/', null, '2026-12-01', 'AP, via the day''s record, says at least six killed. Just Security says five killed and more than 20 wounded. Both stay citations.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'ukraine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('kim-beijing', 'Kim Jong Un arrived in Beijing.', 'The visit is a political event. No trade or population table was attached.', 'Beijing', 'politics', 'landmark', 96, 74, '2026-12-01', 'CHN', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-01', 'Kim Jong Un begins a state visit to China', 'politics', 'The day''s record, citing AP, says Kim Jong Un arrived in Beijing by train for his first state visit to China, focused on economic ties. No trade series was imported.', 'Kim Jong Un Beijing 1 December 2026', 96, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_1', 'kim-beijing', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-01', 'kim-beijing', 'China', 'State visit', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_1', 'A visit, not a statistic.', 'CHN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-01', 'kim-beijing', 'China', 1, 1, 1, 'A visit, not a statistic.', 'AP, via the day''s record: Kim arrived in Beijing. Nothing was added to a series.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-01', 'kim-beijing', 96, 'The day''s record, citing AP, says Kim Jong Un arrived in Beijing by train for his first state visit to China, focused on economic ties. No trade series was imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Kim Jong Un begins a state visit to China', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_1', null, '2026-12-01', 'AP, via the day''s record: Kim arrived in Beijing. Nothing was added to a series.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'kim-beijing'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('estonia-russia-border', 'Estonia closed its border with Russia.', 'The closure is a security decision. It is not a migration table.', 'Estonia', 'politics', 'landmark', 94, 72, '2026-12-01', 'EST', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-01', 'Estonia closes its border with Russia', 'politics', 'Just Security reports that the closure cuts off one of the last land routes between the EU and Russia. No crossing count was imported.', 'Estonia Russia border 1 December 2026', 94, 'https://www.justsecurity.org/166351/early-edition-december-1-2026/', 'estonia-russia-border', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-01', 'estonia-russia-border', 'Estonia', 'Border closed', false, null, 'https://www.justsecurity.org/166351/early-edition-december-1-2026/', 'A policy act. No migration series was substituted.', 'EST', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-01', 'estonia-russia-border', 'Estonia', 1, 1, 1, 'A policy act. No migration series was substituted.', 'Just Security, citing Reuters: the land border was closed. No count was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-01', 'estonia-russia-border', 94, 'Just Security reports that the closure cuts off one of the last land routes between the EU and Russia. No crossing count was imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Estonia closes its border with Russia', 'https://www.justsecurity.org/166351/early-edition-december-1-2026/', null, '2026-12-01', 'Just Security, citing Reuters: the land border was closed. No count was imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'estonia-russia-border'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

update reports set priority = 92, as_of = '2026-12-01', focus_iso = 'PSE', updated_at = now() where slug = 'palestine-battle-deaths';

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-01', 'WHO warns fuel shortages could stop care in Gaza', 'conflict', 'Just Security''s roundup carries the WHO chief''s warning that fuel shortages threaten hospitals and clinics in Gaza. The warning is not a calorie or battle-death cell.', 'Gaza fuel WHO 1 December 2026', 92, 'https://www.justsecurity.org/166351/early-edition-december-1-2026/', 'palestine-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-01', 'palestine-battle-deaths', 'Gaza', 'Fuel warning', false, null, 'https://www.justsecurity.org/166351/early-edition-december-1-2026/', 'A humanitarian warning. Calorie supply for Palestine stays empty. Battle deaths were not changed.', 'PSE', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-01', 'palestine-battle-deaths', 'Gaza', 4, 4, 1, 'A humanitarian warning. Calorie supply for Palestine stays empty. Battle deaths were not changed.', 'The WHO warning is about fuel for care. It was not converted into a death or calorie figure.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-01', 'palestine-battle-deaths', 92, 'Just Security''s roundup carries the WHO chief''s warning that fuel shortages threaten hospitals and clinics in Gaza. The warning is not a calorie or battle-death cell.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'WHO warns fuel shortages could stop care in Gaza', 'https://www.justsecurity.org/166351/early-edition-december-1-2026/', null, '2026-12-01', 'The WHO warning is about fuel for care. It was not converted into a death or calorie figure.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'palestine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-12-02', 'Ukraine strikes', 'conflict_deaths', 'BBC, Reuters, and the Kyiv Independent, via the day''s record', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'rejected', 'Kharkiv and Kyiv are separate incidents with separate tolls. Neither was added to battle deaths.')
on conflict (observed_on, topic, source_url) do update set decision = excluded.decision, series_code = excluded.series_code, reason = excluded.reason;

update reports set priority = 100, as_of = '2026-12-02', focus_iso = 'UKR', updated_at = now() where slug = 'ukraine-battle-deaths';

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-02', 'Strikes in Kharkiv and Kyiv reported separately', 'conflict', 'The day''s record says a cruise missile hit a bus station in Kharkiv, killing six and wounding 13, citing the Kyiv Independent and Reuters. It separately says a drone attack on Kyiv killed ten and wounded 50, citing BBC. The tolls were not added together.', 'Kharkiv Kyiv strikes 2 December 2026', 100, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'ukraine-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-02', 'ukraine-battle-deaths', 'Ukraine', 'Two incidents', false, 'conflict_deaths', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'Two cited tolls, six and ten. Neither was written into the annual series.', 'UKR', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-02', 'ukraine-battle-deaths', 'Ukraine', 3, 2, 2, 'Two cited tolls, six and ten. Neither was written into the annual series.', 'Kharkiv: six killed, per the Kyiv Independent and Reuters. Kyiv: ten killed, per BBC. Not combined. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-02', 'ukraine-battle-deaths', 100, 'The day''s record says a cruise missile hit a bus station in Kharkiv, killing six and wounding 13, citing the Kyiv Independent and Reuters. It separately says a drone attack on Kyiv killed ten and wounded 50, citing BBC. The tolls were not added together.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Strikes in Kharkiv and Kyiv reported separately', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', null, '2026-12-02', 'Kharkiv: six killed, per the Kyiv Independent and Reuters. Kyiv: ten killed, per BBC. Not combined. Not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'ukraine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('uae-sudan-talks', 'The UAE left a four-nation effort on Sudan.', 'Reuters reported the withdrawal. It is not a battle-death update.', 'Sudan', 'politics', 'landmark', 96, 70, '2026-12-02', 'SDN', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-02', 'UAE withdraws from the Sudan peace effort', 'politics', 'The day''s record, citing Reuters, says the United Arab Emirates withdrew from a four-nation effort to end the Sudanese civil war. No battle-death cell was changed.', 'UAE Sudan talks 2 December 2026', 96, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'uae-sudan-talks', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-02', 'uae-sudan-talks', 'Sudan', 'Talks', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'A diplomatic step. The Sudan battle-death series was not edited from this report.', 'SDN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-02', 'uae-sudan-talks', 'Sudan', 1, 1, 1, 'A diplomatic step. The Sudan battle-death series was not edited from this report.', 'Reuters, via the day''s record: the UAE left the four-nation effort. No figure was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-02', 'uae-sudan-talks', 96, 'The day''s record, citing Reuters, says the United Arab Emirates withdrew from a four-nation effort to end the Sudanese civil war. No battle-death cell was changed.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'UAE withdraws from the Sudan peace effort', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', null, '2026-12-02', 'Reuters, via the day''s record: the UAE left the four-nation effort. No figure was imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'uae-sudan-talks'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('papua-unrest', 'Clashes in Papua killed at least 17 people.', 'AP reported the first toll. A later day raised it. The numbers were not merged into a series.', 'Papua', 'conflict', 'swords', 94, 76, '2026-12-02', 'IDN', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-02', 'Arson and clashes in Jayapura and Paniai', 'conflict', 'The day''s record, citing AP, says at least 17 people were killed in arson attacks and clashes in Jayapura and Paniai. The figure was not imported.', 'Papua clashes 2 December 2026', 94, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'papua-unrest', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-02', 'papua-unrest', 'Indonesia', '17 reported', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'An event toll. Not a homicide-rate cell.', 'IDN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-02', 'papua-unrest', 'Indonesia', 1, 1, 1, 'An event toll. Not a homicide-rate cell.', 'AP, via the day''s record: at least 17 killed. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-02', 'papua-unrest', 94, 'The day''s record, citing AP, says at least 17 people were killed in arson attacks and clashes in Jayapura and Paniai. The figure was not imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Arson and clashes in Jayapura and Paniai', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', null, '2026-12-02', 'AP, via the day''s record: at least 17 killed. Not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'papua-unrest'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('senegal-migrant-boat', 'More than 100 people are missing from a boat off West Africa.', 'AFP said they are presumed dead. That is not a migration series.', 'Senegal', 'hazard', 'globe', 92, 68, '2026-12-02', 'SEN', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-02', 'Migrant boat from Senegal, more than 100 presumed dead', 'hazard', 'The day''s record, citing AFP, says more than 100 migrants are presumed dead after a boat journey from Senegal toward Mauritania. The figure was not imported.', 'Senegal migrant boat 2 December 2026', 92, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'senegal-migrant-boat', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-02', 'senegal-migrant-boat', 'Senegal', '100 presumed', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'A presumed toll from one voyage. No migration table was created.', 'SEN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-02', 'senegal-migrant-boat', 'Senegal', 1, 1, 1, 'A presumed toll from one voyage. No migration table was created.', 'AFP, via the day''s record: more than 100 presumed dead. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-02', 'senegal-migrant-boat', 92, 'The day''s record, citing AFP, says more than 100 migrants are presumed dead after a boat journey from Senegal toward Mauritania. The figure was not imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Migrant boat from Senegal, more than 100 presumed dead', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', null, '2026-12-02', 'AFP, via the day''s record: more than 100 presumed dead. Not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'senegal-migrant-boat'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('kenya-turkana-oil', 'Kenya started commercial oil production in Turkana.', 'AFP reported a target of 20,000 barrels a day. That target was not written into income.', 'Kenya', 'politics', 'landmark', 90, 64, '2026-12-02', 'KEN', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-02', 'Kenya launches oil production in Turkana', 'politics', 'The day''s record, citing AFP, says Kenya launched commercial crude production in Turkana County, targeting 20,000 barrels a day. GDP per capita was not changed.', 'Kenya Turkana oil 2 December 2026', 90, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'kenya-turkana-oil', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-02', 'kenya-turkana-oil', 'Kenya', '20,000 barrels a day', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', 'A production target, not a GDP cell.', 'KEN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-02', 'kenya-turkana-oil', 'Kenya', 1, 1, 1, 'A production target, not a GDP cell.', 'AFP, via the day''s record: a 20,000 barrel-a-day target. Not imported into income.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-02', 'kenya-turkana-oil', 90, 'The day''s record, citing AFP, says Kenya launched commercial crude production in Turkana County, targeting 20,000 barrels a day. GDP per capita was not changed.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Kenya launches oil production in Turkana', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2', null, '2026-12-02', 'AFP, via the day''s record: a 20,000 barrel-a-day target. Not imported into income.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'kenya-turkana-oil'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-12-03', 'Nepal flood deaths', 'disaster_deaths', 'EM-DAT via Our World in Data', 'https://ourworldindata.org/grapher/natural-disasters-deaths', 'added', 'Annual deaths from all natural disasters, one definition, including published zeros. The August flood toll declared on this day was not written into the series. The earthquake column was not copied into earthquake deaths.')
on conflict (observed_on, topic, source_url) do update set decision = excluded.decision, series_code = excluded.series_code, reason = excluded.reason;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('nepal-flood-deaths', 'Nepal declared thousands of the missing from the August floods to be dead.', 'The disaster authority''s toll is an event count. The EM-DAT annual series was added beside it and was not overwritten.', 'Nepal', 'hazard', 'globe', 100, 88, '2026-12-03', 'NPL', 2025, '{disaster_deaths}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-03', 'Nepal declares the missing from the August floods dead', 'hazard', 'Just Security says the disaster authority reported that nearly 4,000 people first listed as missing are now confirmed dead, and that the overall toll from the floods is 5,366. EM-DAT''s latest Nepal row is 2025 and is not that toll.', 'Nepal flood deaths 3 December 2026', 100, 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', 'nepal-flood-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-03', 'nepal-flood-deaths', 'Nepal', '5,366 reported', false, 'disaster_deaths', 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', 'The 5,366 figure is the flood declaration. It was not written into the annual disaster-deaths series, whose latest year is 2025.', 'NPL', 2025)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-03', 'nepal-flood-deaths', 'Nepal', 1, 1, 1, 'The 5,366 figure is the flood declaration. It was not written into the annual disaster-deaths series, whose latest year is 2025.', 'Just Security cites the Nepal disaster authority: nearly 4,000 missing now confirmed dead, overall toll 5,366. EM-DAT was added as the annual table and was not set to that toll.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-03', 'nepal-flood-deaths', 100, 'Just Security says the disaster authority reported that nearly 4,000 people first listed as missing are now confirmed dead, and that the overall toll from the floods is 5,366. EM-DAT''s latest Nepal row is 2025 and is not that toll.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Nepal declares the missing from the August floods dead', 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', null, '2026-12-03', 'Just Security cites the Nepal disaster authority: nearly 4,000 missing now confirmed dead, overall toll 5,366. EM-DAT was added as the annual table and was not set to that toll.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'nepal-flood-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

update reports set priority = 98, as_of = '2026-12-03', focus_iso = 'UKR', updated_at = now() where slug = 'ukraine-battle-deaths';

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-03', 'A Kyiv shopping-center strike, with tolls that do not match', 'conflict', 'Just Security says Mayor Klitschko confirmed at least four people killed. Another same-day brief says five were killed. The day''s record, citing AP, says four killed and 26 wounded. The counts were not merged.', 'Kyiv shopping center 3 December 2026', 98, 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', 'ukraine-battle-deaths', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-03', 'ukraine-battle-deaths', 'Ukraine', '4 or 5', false, 'conflict_deaths', 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', 'Publishers do not agree on four or five. Neither was imported.', 'UKR', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-03', 'ukraine-battle-deaths', 'Ukraine', 4, 3, 3, 'Publishers do not agree on four or five. Neither was imported.', 'Klitschko''s figure, via Just Security, is at least four. A same-day brief says five. AP''s figure on the day''s record is four killed and 26 wounded.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-03', 'ukraine-battle-deaths', 98, 'Just Security says Mayor Klitschko confirmed at least four people killed. Another same-day brief says five were killed. The day''s record, citing AP, says four killed and 26 wounded. The counts were not merged.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'A Kyiv shopping-center strike, with tolls that do not match', 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', null, '2026-12-03', 'Klitschko''s figure, via Just Security, is at least four. A same-day brief says five. AP''s figure on the day''s record is four killed and 26 wounded.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'ukraine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

update reports set priority = 96, as_of = '2026-12-03', focus_iso = 'IRN', updated_at = now() where slug = 'hormuz-mines';

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-03', 'Another tanker reported on a mine in Hormuz', 'conflict', 'Just Security, citing Reuters, says the IRGC reported that a tanker exploded and caught fire after hitting a mine while leaving the strait. This is a further incident, not a revision of the three-tanker report, and it was not imported.', 'Hormuz tanker 3 December 2026', 96, 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', 'hormuz-mines', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-03', 'hormuz-mines', 'Iran', 'One tanker', false, null, 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', 'A separate incident report. Still not a country-year series.', 'IRN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-03', 'hormuz-mines', 'Iran', 2, 1, 1, 'A separate incident report. Still not a country-year series.', 'Reuters, via Just Security: one tanker hit a mine and caught fire. Not added to the earlier three-tanker report.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-03', 'hormuz-mines', 96, 'Just Security, citing Reuters, says the IRGC reported that a tanker exploded and caught fire after hitting a mine while leaving the strait. This is a further incident, not a revision of the three-tanker report, and it was not imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Another tanker reported on a mine in Hormuz', 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', null, '2026-12-03', 'Reuters, via Just Security: one tanker hit a mine and caught fire. Not added to the earlier three-tanker report.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'hormuz-mines'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

update reports set priority = 94, as_of = '2026-12-03', focus_iso = 'ISR', updated_at = now() where slug = 'israel-coalition-talks';

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-03', 'Allied lawmakers kept talking to Eisenkot', 'politics', 'Just Security, citing Reuters, says six lawmakers broke with a party leader and said they would keep negotiating with Gadi Eisenkot. No population figure was attached.', 'Eisenkot coalition 3 December 2026', 94, 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', 'israel-coalition-talks', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-03', 'israel-coalition-talks', 'Israel', 'Coalition', false, null, 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', 'A political shift. No series was substituted.', 'ISR', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-03', 'israel-coalition-talks', 'Israel', 2, 1, 1, 'A political shift. No series was substituted.', 'Reuters, via Just Security: six lawmakers said they would continue talks with Eisenkot. Not a statistic.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-03', 'israel-coalition-talks', 94, 'Just Security, citing Reuters, says six lawmakers broke with a party leader and said they would keep negotiating with Gadi Eisenkot. No population figure was attached.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Allied lawmakers kept talking to Eisenkot', 'https://www.justsecurity.org/166729/early-edition-december-3-2026/', null, '2026-12-03', 'Reuters, via Just Security: six lawmakers said they would continue talks with Eisenkot. Not a statistic.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'israel-coalition-talks'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('denmark-france-nuclear', 'Denmark agreed to join France''s nuclear deterrent.', 'Reuters reported the agreement. It is not an arms table.', 'Denmark', 'politics', 'landmark', 92, 66, '2026-12-03', 'DNK', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-03', 'Denmark signs onto France''s nuclear umbrella', 'politics', 'The day''s record, citing Reuters, says Denmark signed an agreement to join France''s nuclear deterrence while France keeps control of the force. No arsenal count was imported.', 'Denmark France nuclear 3 December 2026', 92, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_3', 'denmark-france-nuclear', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-03', 'denmark-france-nuclear', 'Denmark', 'Agreement', false, null, 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_3', 'A treaty step. No weapons series was created.', 'DNK', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-03', 'denmark-france-nuclear', 'Denmark', 1, 1, 1, 'A treaty step. No weapons series was created.', 'Reuters, via the day''s record: Denmark joined the arrangement. No count was imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-03', 'denmark-france-nuclear', 92, 'The day''s record, citing Reuters, says Denmark signed an agreement to join France''s nuclear deterrence while France keeps control of the force. No arsenal count was imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Denmark signs onto France''s nuclear umbrella', 'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_3', null, '2026-12-03', 'Reuters, via the day''s record: Denmark joined the arrangement. No count was imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'denmark-france-nuclear'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-12-04', 'Papua unrest', null, 'Al Jazeera', 'https://www.aljazeera.com/news/2026/12/4/indonesian-police-report-at-least-62-people-killed-in-papua-unrest', 'rejected', 'The toll rose from the 17 reported on 2 December to 62. Both figures stay citations. Neither was written into a series.')
on conflict (observed_on, topic, source_url) do update set decision = excluded.decision, series_code = excluded.series_code, reason = excluded.reason;

update reports set priority = 100, as_of = '2026-12-04', focus_iso = 'IDN', updated_at = now() where slug = 'papua-unrest';

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-04', 'Papua''s reported death toll rose to 62', 'conflict', 'Al Jazeera says Indonesian police reported at least 62 people killed and 69 injured, up from the 17 cited on 2 December. The two figures were not averaged and were not imported.', 'Papua death toll 4 December 2026', 100, 'https://www.aljazeera.com/news/2026/12/4/indonesian-police-report-at-least-62-people-killed-in-papua-unrest', 'papua-unrest', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-04', 'papua-unrest', 'Indonesia', '62 reported', false, null, 'https://www.aljazeera.com/news/2026/12/4/indonesian-police-report-at-least-62-people-killed-in-papua-unrest', 'A revised event toll. Not a homicide-rate cell.', 'IDN', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-04', 'papua-unrest', 'Indonesia', 2, 1, 1, 'A revised event toll. Not a homicide-rate cell.', 'Al Jazeera: at least 62 killed and 69 injured. The 2 December report of 17 was not deleted and was not merged.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-04', 'papua-unrest', 100, 'Al Jazeera says Indonesian police reported at least 62 people killed and 69 injured, up from the 17 cited on 2 December. The two figures were not averaged and were not imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Papua''s reported death toll rose to 62', 'https://www.aljazeera.com/news/2026/12/4/indonesian-police-report-at-least-62-people-killed-in-papua-unrest', null, '2026-12-04', 'Al Jazeera: at least 62 killed and 69 injured. The 2 December report of 17 was not deleted and was not merged.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'papua-unrest'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('yoon-sentence', 'A court cut Yoon Suk Yeol''s sentence to 23 years.', 'The term had been 30 years. The ruling is not a crime series.', 'Yoon', 'politics', 'scale', 96, 74, '2026-12-04', 'KOR', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-04', 'Seoul court reduces Yoon''s sentence', 'politics', 'France 24, citing AFP, says the Seoul High Court cut the former president''s sentence from 30 years to 23 for drone incursions into North Korea. No crime rate was changed.', 'Yoon sentence 4 December 2026', 96, 'https://www.france24.com/en/live-news/20261204-south-korea-cuts-ex-president-s-jail-term-for-drone-flights-to-north-1', 'yoon-sentence', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-04', 'yoon-sentence', 'South Korea', '23 years', false, null, 'https://www.france24.com/en/live-news/20261204-south-korea-cuts-ex-president-s-jail-term-for-drone-flights-to-north-1', 'A sentence, not a statistical table.', 'KOR', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-04', 'yoon-sentence', 'South Korea', 1, 1, 1, 'A sentence, not a statistical table.', 'AFP via France 24: 30 years reduced to 23. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-04', 'yoon-sentence', 96, 'France 24, citing AFP, says the Seoul High Court cut the former president''s sentence from 30 years to 23 for drone incursions into North Korea. No crime rate was changed.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Seoul court reduces Yoon''s sentence', 'https://www.france24.com/en/live-news/20261204-south-korea-cuts-ex-president-s-jail-term-for-drone-flights-to-north-1', null, '2026-12-04', 'AFP via France 24: 30 years reduced to 23. Not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'yoon-sentence'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('austria-conscription', 'Austria lengthened compulsory military service to nine months.', 'Reuters reported the change, from six months, starting January 2027. It is not a conflict series.', 'Austria', 'politics', 'landmark', 94, 70, '2026-12-04', 'AUT', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-04', 'Austria extends military service to nine months', 'politics', 'Reuters says Austria will extend compulsory service for men from six months to nine starting January 2027, citing the Russian threat. No force-size table was imported.', 'Austria conscription 4 December 2026', 94, 'https://www.reuters.com/world/austria-extend-compulsory-military-service-nine-months-2026-12-04/', 'austria-conscription', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-04', 'austria-conscription', 'Austria', '9 months', false, null, 'https://www.reuters.com/world/austria-extend-compulsory-military-service-nine-months-2026-12-04/', 'A policy change. Not written into battle deaths.', 'AUT', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-04', 'austria-conscription', 'Austria', 1, 1, 1, 'A policy change. Not written into battle deaths.', 'Reuters: six months becomes nine in January 2027. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-04', 'austria-conscription', 94, 'Reuters says Austria will extend compulsory service for men from six months to nine starting January 2027, citing the Russian threat. No force-size table was imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Austria extends military service to nine months', 'https://www.reuters.com/world/austria-extend-compulsory-military-service-nine-months-2026-12-04/', null, '2026-12-04', 'Reuters: six months becomes nine in January 2027. Not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'austria-conscription'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('myanmar-icj-protests', 'Nationalists in Myanmar protested an ICJ genocide ruling.', 'Al Jazeera reported rallies in Yangon and Mandalay. The protests are not the airstrike toll and not a battle-death cell.', 'Myanmar', 'politics', 'landmark', 92, 68, '2026-12-04', 'MMR', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-04', 'Protests in Myanmar against an ICJ Rohingya ruling', 'politics', 'Al Jazeera says hundreds demonstrated in Yangon and Mandalay against an ICJ ruling, organized by nationalist groups. No casualty figure from the rallies was imported.', 'Myanmar ICJ protests 4 December 2026', 92, 'https://www.aljazeera.com/news/2026/12/4/nationalist-protesters-in-myanmar-rally-against-un-courts-genocide-ruling', 'myanmar-icj-protests', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-04', 'myanmar-icj-protests', 'Myanmar', 'Protests', false, null, 'https://www.aljazeera.com/news/2026/12/4/nationalist-protesters-in-myanmar-rally-against-un-courts-genocide-ruling', 'Separate from the 28 November airstrikes. No series was changed.', 'MMR', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-04', 'myanmar-icj-protests', 'Myanmar', 1, 1, 1, 'Separate from the 28 November airstrikes. No series was changed.', 'Al Jazeera: rallies in two cities. No death toll was stated for the protests, and none was invented.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-04', 'myanmar-icj-protests', 92, 'Al Jazeera says hundreds demonstrated in Yangon and Mandalay against an ICJ ruling, organized by nationalist groups. No casualty figure from the rallies was imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Protests in Myanmar against an ICJ Rohingya ruling', 'https://www.aljazeera.com/news/2026/12/4/nationalist-protesters-in-myanmar-rally-against-un-courts-genocide-ruling', null, '2026-12-04', 'Al Jazeera: rallies in two cities. No death toll was stated for the protests, and none was invented.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'myanmar-icj-protests'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('sarov-accident', 'Five people were killed at a Russian nuclear research center.', 'NBC reported the accident at Sarov. It was not added to disaster deaths.', 'Sarov', 'hazard', 'globe', 90, 72, '2026-12-04', 'RUS', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-04', 'Fatal accident at the Sarov nuclear center', 'hazard', 'NBC says five people were killed in an accident at the All-Russian Scientific Research Institute of Experimental Physics in Sarov. The five were not written into disaster deaths.', 'Sarov accident 4 December 2026', 90, 'https://www.nbcnews.com/world/russia/russian-nuclear-research-center-sarov-nizhny-novgorod-emergency-fire-rcna612771', 'sarov-accident', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-04', 'sarov-accident', 'Russia', '5 killed', false, null, 'https://www.nbcnews.com/world/russia/russian-nuclear-research-center-sarov-nizhny-novgorod-emergency-fire-rcna612771', 'An industrial accident, not the EM-DAT natural-disaster series.', 'RUS', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-04', 'sarov-accident', 'Russia', 1, 1, 1, 'An industrial accident, not the EM-DAT natural-disaster series.', 'NBC: five killed. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-04', 'sarov-accident', 90, 'NBC says five people were killed in an accident at the All-Russian Scientific Research Institute of Experimental Physics in Sarov. The five were not written into disaster deaths.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Fatal accident at the Sarov nuclear center', 'https://www.nbcnews.com/world/russia/russian-nuclear-research-center-sarov-nizhny-novgorod-emergency-fire-rcna612771', null, '2026-12-04', 'NBC: five killed. Not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'sarov-accident'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values ('2026-12-05', 'Reko Diq attack', null, 'BBC News', 'https://www.bbc.com/news/articles/cm782xw1dw56o', 'rejected', 'Eight people killed at a mine is an attack toll. It is not a country-year table, and it was not imported.')
on conflict (observed_on, topic, source_url) do update set decision = excluded.decision, series_code = excluded.series_code, reason = excluded.reason;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('reko-diq-attack', 'Gunmen attacked the Reko Diq mine in Balochistan.', 'BBC reported eight people killed, including three foreigners, and 14 wounded. The toll was not imported.', 'Balochistan', 'conflict', 'swords', 100, 80, '2026-12-05', 'PAK', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-05', 'Attack at the Reko Diq mine', 'conflict', 'BBC says Balochistan Liberation Front gunmen opened fire and took hostages at the Reko Diq mine, killing eight people including three foreigners and wounding 14. The attackers were killed in a shootout. The toll was not imported.', 'Reko Diq 5 December 2026', 100, 'https://www.bbc.com/news/articles/cm782xw1dw56o', 'reko-diq-attack', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-05', 'reko-diq-attack', 'Pakistan', '8 killed', false, null, 'https://www.bbc.com/news/articles/cm782xw1dw56o', 'One attack. Not a battle-death cell.', 'PAK', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-05', 'reko-diq-attack', 'Pakistan', 1, 1, 1, 'One attack. Not a battle-death cell.', 'BBC: eight killed, including three foreigners, and 14 wounded. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-05', 'reko-diq-attack', 100, 'BBC says Balochistan Liberation Front gunmen opened fire and took hostages at the Reko Diq mine, killing eight people including three foreigners and wounding 14. The attackers were killed in a shootout. The toll was not imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Attack at the Reko Diq mine', 'https://www.bbc.com/news/articles/cm782xw1dw56o', null, '2026-12-05', 'BBC: eight killed, including three foreigners, and 14 wounded. Not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'reko-diq-attack'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('fort-hood-execution', 'The US Army executed Nidal Hasan.', 'BBC reported the execution for the 2009 Fort Hood shooting. The 2009 toll was not rewritten.', 'Fort Hood', 'politics', 'scale', 96, 70, '2026-12-05', 'USA', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-05', 'Nidal Hasan executed for the Fort Hood shooting', 'politics', 'BBC says the US Army executed Nidal Hasan by firing squad for the 2009 Fort Hood shooting, which killed 13 people and injured 32. Those 2009 figures were not added to the homicide series.', 'Nidal Hasan execution 5 December 2026', 96, 'https://www.bbc.com/news/articles/cv8e0507432jo', 'fort-hood-execution', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-05', 'fort-hood-execution', 'United States', 'Execution', false, null, 'https://www.bbc.com/news/articles/cv8e0507432jo', 'A sentence carried out. The homicide series was not edited.', 'USA', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-05', 'fort-hood-execution', 'United States', 1, 1, 1, 'A sentence carried out. The homicide series was not edited.', 'BBC: Hasan was executed. The 2009 shooting killed 13 and injured 32, as reported. Not imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-05', 'fort-hood-execution', 96, 'BBC says the US Army executed Nidal Hasan by firing squad for the 2009 Fort Hood shooting, which killed 13 people and injured 32. Those 2009 figures were not added to the homicide series.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Nidal Hasan executed for the Fort Hood shooting', 'https://www.bbc.com/news/articles/cv8e0507432jo', null, '2026-12-05', 'BBC: Hasan was executed. The 2009 shooting killed 13 and injured 32, as reported. Not imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'fort-hood-execution'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('nauru-fiji-hiv', 'Nauru required HIV screening for travelers from Fiji.', 'AFP reported the rule after Fiji declared a public health emergency. No prevalence rate was imported.', 'Nauru', 'hazard', 'globe', 94, 66, '2026-12-05', 'NRU', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-05', 'Nauru screens travelers from Fiji for HIV', 'hazard', 'AFP says Nauru now requires HIV screening for travelers from Fiji, after Fiji''s public health emergency. Tests must be no older than three months, or taken within 48 hours of arrival. No infection rate was imported.', 'Nauru Fiji HIV 5 December 2026', 94, 'https://www.afp.com/en/nauru-imposes-mandatory-hiv-testing-travellers-fiji', 'nauru-fiji-hiv', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-05', 'nauru-fiji-hiv', 'Nauru', 'Screening', false, null, 'https://www.afp.com/en/nauru-imposes-mandatory-hiv-testing-travellers-fiji', 'A travel rule. No HIV series was created from it.', 'NRU', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-05', 'nauru-fiji-hiv', 'Nauru', 1, 1, 1, 'A travel rule. No HIV series was created from it.', 'AFP: compulsory screening, no prevalence figure imported.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-05', 'nauru-fiji-hiv', 94, 'AFP says Nauru now requires HIV screening for travelers from Fiji, after Fiji''s public health emergency. Tests must be no older than three months, or taken within 48 hours of arrival. No infection rate was imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Nauru screens travelers from Fiji for HIV', 'https://www.afp.com/en/nauru-imposes-mandatory-hiv-testing-travellers-fiji', null, '2026-12-05', 'AFP: compulsory screening, no prevalence figure imported.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'nauru-fiji-hiv'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('gambia-election', 'Gambians voted for president.', 'AP reported the vote. The result is not in yet, and no turnout figure was invented.', 'Gambia', 'politics', 'landmark', 92, 64, '2026-12-05', 'GMB', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-05', 'Gambia holds a presidential election', 'politics', 'AP says Gambians voted with Adama Barrow facing Ousainou Darboe and Talib Ahmed Bensouda, amid unemployment and the cost of living. No result or turnout was imported.', 'Gambia election 5 December 2026', 92, 'https://apnews.com/article/gambia-president-election-marbles-83fafad617e61a00124e8229472a4306', 'gambia-election', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-05', 'gambia-election', 'Gambia', 'Voting', false, null, 'https://apnews.com/article/gambia-president-election-marbles-83fafad617e61a00124e8229472a4306', 'An election in progress on this day. No count was invented.', 'GMB', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-05', 'gambia-election', 'Gambia', 1, 1, 1, 'An election in progress on this day. No count was invented.', 'AP: the vote was held. No winner and no turnout were stored.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-05', 'gambia-election', 92, 'AP says Gambians voted with Adama Barrow facing Ousainou Darboe and Talib Ahmed Bensouda, amid unemployment and the cost of living. No result or turnout was imported.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Gambia holds a presidential election', 'https://apnews.com/article/gambia-president-election-marbles-83fafad617e61a00124e8229472a4306', null, '2026-12-05', 'AP: the vote was held. No winner and no turnout were stored.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'gambia-election'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into reports (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, focus_iso, focus_year, series_codes, analysis, span)
values ('abu-dhabi-grand-prix', 'Isack Hadjar took pole in Abu Dhabi.', 'A sports result. No population series was attached.', 'Abu Dhabi', 'other', 'globe', 90, 40, '2026-12-05', 'ARE', null, '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set title = excluded.title, dek = excluded.dek, tab_label = excluded.tab_label, priority = excluded.priority, as_of = excluded.as_of, focus_iso = excluded.focus_iso, series_codes = excluded.series_codes, updated_at = now();

insert into interest_findings (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
values ('2026-12-05', 'Hadjar takes his first Formula 1 pole', 'other', 'Road & Track reports that Isack Hadjar secured his first pole position, for Red Bull, at the Abu Dhabi Grand Prix. It is not a statistical series.', 'Abu Dhabi Grand Prix pole 5 December 2026', 90, 'https://www.roadandtrack.com/news/a74619906/isack-hadjar-first-f1-pole-abu-dhabi/', 'abu-dhabi-grand-prix', 'shipped', 'press')
on conflict (observed_on, topic) do update set summary = excluded.summary, priority = excluded.priority, source_url = excluded.source_url, report_slug = excluded.report_slug, pipeline_status = excluded.pipeline_status;
insert into topic_context (observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso, focus_year)
values ('2026-12-05', 'abu-dhabi-grand-prix', 'United Arab Emirates', 'Pole', false, null, 'https://www.roadandtrack.com/news/a74619906/isack-hadjar-first-f1-pole-abu-dhabi/', 'A race result. Nothing was added to the warehouse.', 'ARE', null)
on conflict (observed_on, report_slug) do update set label = excluded.label, value_text = excluded.value_text, aligned = excluded.aligned, series_code = excluded.series_code, note = excluded.note, focus_iso = excluded.focus_iso, focus_year = excluded.focus_year;
insert into topic_trends (observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check)
values ('2026-12-05', 'abu-dhabi-grand-prix', 'United Arab Emirates', 1, 1, 1, 'A race result. Nothing was added to the warehouse.', 'Road & Track: first pole for Hadjar. Not a population figure.')
on conflict (observed_on, report_slug) do update set label = excluded.label, fact_check = excluded.fact_check, trend_note = excluded.trend_note, days_on_record = excluded.days_on_record, streak = excluded.streak;
insert into story_snapshots (observed_on, report_slug, priority, note)
values ('2026-12-05', 'abu-dhabi-grand-prix', 90, 'Road & Track reports that Isack Hadjar secured his first pole position, for Red Bull, at the Abu Dhabi Grand Prix. It is not a statistical series.')
on conflict (observed_on, report_slug) do update set priority = excluded.priority, note = excluded.note;
insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'Hadjar takes his first Formula 1 pole', 'https://www.roadandtrack.com/news/a74619906/isack-hadjar-first-f1-pole-abu-dhabi/', null, '2026-12-05', 'Road & Track: first pole for Hadjar. Not a population figure.', 80, 'The public record for this topic.', 'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'abu-dhabi-grand-prix'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-12-03', 'disaster_deaths', 1900, 2025, 218, 6425, 127,
  'https://ourworldindata.org/grapher/natural-disasters-deaths',
  'Added from EM-DAT. Latest year 2025 covers 127 countries. Published zeros were kept. The Nepal flood toll of 5,366 was not written in. No 2026 row was estimated.')
on conflict (observed_on, series_code) do update set points = excluded.points, quality_note = excluded.quality_note;

insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-12-05', 'homicide_rate_per_100k', 1990, 2024, 199, 4206, 10,
  'https://ourworldindata.org/grapher/homicide-rate-unodc',
  'Checked on the 5 December backfill. Coverage 1990–2024, 199 countries, 4206 points. No cell was invented.')
on conflict (observed_on, series_code) do update set quality_note = excluded.quality_note;

insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-12-05', 'calorie_supply', 1274, 2024, 192, 10605, 181,
  'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply',
  'Checked on the 5 December backfill. Coverage 1274–2024, 192 countries, 10605 points. No cell was invented.')
on conflict (observed_on, series_code) do update set quality_note = excluded.quality_note;

insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-12-05', 'conflict_deaths', 1989, 2026, 197, 7486, 197,
  'https://ourworldindata.org/grapher/deaths-in-armed-conflicts-by-country',
  'Checked on the 5 December backfill. Coverage 1989–2026, 197 countries, 7486 points. No cell was invented.')
on conflict (observed_on, series_code) do update set quality_note = excluded.quality_note;

insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-12-05', 'gdp_per_capita', 1990, 2025, 198, 6959, 184,
  'https://ourworldindata.org/grapher/gdp-per-capita-worldbank',
  'Checked on the 5 December backfill. Coverage 1990–2025, 198 countries, 6959 points. No cell was invented.')
on conflict (observed_on, series_code) do update set quality_note = excluded.quality_note;

insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-12-05', 'alcohol_per_capita', 2000, 2020, 187, 3891, 185,
  'https://ourworldindata.org/grapher/total-alcohol-consumption-per-capita-litres-of-pure-alcohol',
  'Checked on the 5 December backfill. Coverage 2000–2020, 187 countries, 3891 points. No cell was invented.')
on conflict (observed_on, series_code) do update set quality_note = excluded.quality_note;

insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-12-05', 'temperature_anomaly', 1940, 2025, 193, 16598, 193,
  'https://ourworldindata.org/grapher/annual-temperature-anomalies',
  'Checked on the 5 December backfill. Coverage 1940–2025, 193 countries, 16598 points. No cell was invented.')
on conflict (observed_on, series_code) do update set quality_note = excluded.quality_note;

insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-12-05', 'earthquake_deaths', 1500, 2024, 115, 1678, 14,
  'https://ourworldindata.org/grapher/earthquake-deaths',
  'Checked on the 5 December backfill. Coverage 1500–2024, 115 countries, 1678 points. No cell was invented.')
on conflict (observed_on, series_code) do update set quality_note = excluded.quality_note;

insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values ('2026-12-05', 'disaster_deaths', 1900, 2025, 218, 6425, 127,
  'https://ourworldindata.org/grapher/natural-disasters-deaths',
  'Checked on the 5 December backfill. Coverage 1900–2025, 218 countries, 6425 points. No cell was invented.')
on conflict (observed_on, series_code) do update set quality_note = excluded.quality_note;

insert into country_trends (series_code, iso3, latest_year, latest_value, prior_year, prior_value, delta, observed_on)
values
('homicide_rate_per_100k','ESP',2023,0.69,2022,0.68,0.009999999999999898,date '2026-12-05'),
('calorie_supply','ESP',2024,3394.3499,2023,3377,17.34990000000016,date '2026-12-05'),
('conflict_deaths','ESP',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','ESP',2025,49318,2024,48460,858,date '2026-12-05'),
('alcohol_per_capita','ESP',2020,9.16,2019,10.91,-1.75,date '2026-12-05'),
('temperature_anomaly','ESP',2025,0.91,2024,0.9,0.010000000000000009,date '2026-12-05'),
('earthquake_deaths','ESP',2011,10,1997,2,8,date '2026-12-05'),
('disaster_deaths','ESP',2025,3901,2024,6978,-3077,date '2026-12-05'),
('homicide_rate_per_100k','PSE',2022,0.62,2021,0.66,-0.040000000000000036,date '2026-12-05'),
('conflict_deaths','PSE',2026,1157,2025,14505,-13348,date '2026-12-05'),
('gdp_per_capita','PSE',2025,4272,2024,4190,82,date '2026-12-05'),
('temperature_anomaly','PSE',2025,0.95,2024,1.04,-0.09000000000000008,date '2026-12-05'),
('disaster_deaths','PSE',2025,18,2022,4,14,date '2026-12-05'),
('homicide_rate_per_100k','SAU',2019,0.94,2018,0.74,0.19999999999999996,date '2026-12-05'),
('calorie_supply','SAU',2024,3618.5613,2023,3659,-40.43870000000015,date '2026-12-05'),
('conflict_deaths','SAU',2026,30,2025,5,25,date '2026-12-05'),
('gdp_per_capita','SAU',2025,63051,2024,63194,-143,date '2026-12-05'),
('alcohol_per_capita','SAU',2020,0,2019,0,0,date '2026-12-05'),
('temperature_anomaly','SAU',2025,0.57,2024,1.16,-0.59,date '2026-12-05'),
('disaster_deaths','SAU',2024,1301,2020,3,1298,date '2026-12-05'),
('homicide_rate_per_100k','PHL',2023,4.35,2019,4.3,0.04999999999999982,date '2026-12-05'),
('calorie_supply','PHL',2024,2964.9302,2023,2982,-17.069800000000214,date '2026-12-05'),
('conflict_deaths','PHL',2026,137,2025,144,-7,date '2026-12-05'),
('gdp_per_capita','PHL',2025,10747,2024,10378,369,date '2026-12-05'),
('alcohol_per_capita','PHL',2020,5.66,2019,6.18,-0.5199999999999996,date '2026-12-05'),
('temperature_anomaly','PHL',2025,0.41,2024,0.83,-0.42,date '2026-12-05'),
('earthquake_deaths','PHL',2023,14,2022,11,3,date '2026-12-05'),
('disaster_deaths','PHL',2025,621,2024,514,107,date '2026-12-05'),
('homicide_rate_per_100k','USA',2023,5.76,2022,6.51,-0.75,date '2026-12-05'),
('calorie_supply','USA',2024,3949.73,2023,3947,2.730000000000018,date '2026-12-05'),
('conflict_deaths','USA',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','USA',2025,76931,2024,75698,1233,date '2026-12-05'),
('alcohol_per_capita','USA',2020,9.9,2019,9.57,0.33000000000000007,date '2026-12-05'),
('temperature_anomaly','USA',2025,0.83,2024,1.12,-0.29000000000000015,date '2026-12-05'),
('earthquake_deaths','USA',2023,1,2022,2,-1,date '2026-12-05'),
('disaster_deaths','USA',2025,463,2024,1464,-1001,date '2026-12-05'),
('homicide_rate_per_100k','IRN',2014,2.38,2013,2.53,-0.1499999999999999,date '2026-12-05'),
('calorie_supply','IRN',2024,2863.8604,2023,2875,-11.139599999999973,date '2026-12-05'),
('conflict_deaths','IRN',2026,3651,2025,1243,2408,date '2026-12-05'),
('gdp_per_capita','IRN',2025,16833,2024,17484,-651,date '2026-12-05'),
('alcohol_per_capita','IRN',2020,0.51,2019,0.7,-0.18999999999999995,date '2026-12-05'),
('temperature_anomaly','IRN',2025,1.37,2024,1.11,0.26,date '2026-12-05'),
('earthquake_deaths','IRN',2024,4,2023,3,1,date '2026-12-05'),
('disaster_deaths','IRN',2025,16,2024,48,-32,date '2026-12-05'),
('homicide_rate_per_100k','UKR',2021,3.78,2020,3.8,-0.020000000000000018,date '2026-12-05'),
('calorie_supply','UKR',2024,2714.5898,2023,2785,-70.4101999999998,date '2026-12-05'),
('conflict_deaths','UKR',2026,64006,2025,90345,-26339,date '2026-12-05'),
('gdp_per_capita','UKR',2025,16155,2024,16371,-216,date '2026-12-05'),
('alcohol_per_capita','UKR',2020,9.24,2019,8.7,0.5400000000000009,date '2026-12-05'),
('temperature_anomaly','UKR',2025,1.31,2024,2.39,-1.08,date '2026-12-05'),
('earthquake_deaths','UKR',1927,11,null,null,null,date '2026-12-05'),
('disaster_deaths','UKR',2025,9,2023,12,-3,date '2026-12-05'),
('homicide_rate_per_100k','CHN',2020,0.5,2019,0.52,-0.020000000000000018,date '2026-12-05'),
('calorie_supply','CHN',2024,3495.89,2023,3526,-30.110000000000127,date '2026-12-05'),
('conflict_deaths','CHN',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','CHN',2025,25066,2024,23841,1225,date '2026-12-05'),
('alcohol_per_capita','CHN',2020,4.58,2019,5.73,-1.1500000000000004,date '2026-12-05'),
('temperature_anomaly','CHN',2025,1.03,2024,1.16,-0.1299999999999999,date '2026-12-05'),
('earthquake_deaths','CHN',2024,3,2023,151,-148,date '2026-12-05'),
('disaster_deaths','CHN',2025,375,2024,515,-140,date '2026-12-05'),
('homicide_rate_per_100k','EST',2023,1.54,2022,1.48,0.06000000000000005,date '2026-12-05'),
('calorie_supply','EST',2024,3324.975,2023,3286,38.97499999999991,date '2026-12-05'),
('conflict_deaths','EST',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','EST',2025,41604,2024,41185,419,date '2026-12-05'),
('alcohol_per_capita','EST',2020,10.68,2019,11.26,-0.5800000000000001,date '2026-12-05'),
('temperature_anomaly','EST',2025,1.38,2024,1.69,-0.31000000000000005,date '2026-12-05'),
('disaster_deaths','EST',2025,24,2024,85,-61,date '2026-12-05'),
('calorie_supply','SDN',2024,2321.41,2023,2246.1294,75.28060000000005,date '2026-12-05'),
('conflict_deaths','SDN',2026,4062,2025,75164,-71102,date '2026-12-05'),
('gdp_per_capita','SDN',2025,1873,2024,1861,12,date '2026-12-05'),
('alcohol_per_capita','SDN',2020,0.01,2019,0,0.01,date '2026-12-05'),
('temperature_anomaly','SDN',2025,0.58,2024,0.58,0,date '2026-12-05'),
('earthquake_deaths','SDN',1993,2,null,null,null,date '2026-12-05'),
('disaster_deaths','SDN',2025,432,2024,132,300,date '2026-12-05'),
('homicide_rate_per_100k','IDN',2022,0.3,2004,0.62,-0.32,date '2026-12-05'),
('calorie_supply','IDN',2024,2904.16,2023,2900,4.1599999999998545,date '2026-12-05'),
('conflict_deaths','IDN',2026,71,2025,104,-33,date '2026-12-05'),
('gdp_per_capita','IDN',2025,15091,2024,14470,621,date '2026-12-05'),
('alcohol_per_capita','IDN',2020,0.07,2019,0.11,-0.039999999999999994,date '2026-12-05'),
('temperature_anomaly','IDN',2025,0.37,2024,0.88,-0.51,date '2026-12-05'),
('earthquake_deaths','IDN',2024,4,2023,6,-2,date '2026-12-05'),
('disaster_deaths','IDN',2025,1509,2024,290,1219,date '2026-12-05'),
('calorie_supply','SEN',2024,2871.1987,2023,2847,24.198699999999917,date '2026-12-05'),
('conflict_deaths','SEN',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','SEN',2025,4668,2024,4477,191,date '2026-12-05'),
('alcohol_per_capita','SEN',2020,0.38,2019,0.41,-0.02999999999999997,date '2026-12-05'),
('temperature_anomaly','SEN',2025,-0.21,2024,0.44,-0.65,date '2026-12-05'),
('disaster_deaths','SEN',2024,0,2022,0,0,date '2026-12-05'),
('homicide_rate_per_100k','KEN',2022,4.87,2021,5.25,-0.3799999999999999,date '2026-12-05'),
('calorie_supply','KEN',2024,2190.1497,2023,2146,44.14969999999994,date '2026-12-05'),
('conflict_deaths','KEN',2026,3,2025,70,-67,date '2026-12-05'),
('gdp_per_capita','KEN',2025,5995,2024,5841,154,date '2026-12-05'),
('alcohol_per_capita','KEN',2020,2.47,2019,2.87,-0.3999999999999999,date '2026-12-05'),
('temperature_anomaly','KEN',2025,0.56,2024,0.8,-0.24,date '2026-12-05'),
('earthquake_deaths','KEN',1968,1,null,null,null,date '2026-12-05'),
('disaster_deaths','KEN',2025,51,2024,536,-485,date '2026-12-05'),
('homicide_rate_per_100k','NPL',2020,2.13,2019,1.95,0.17999999999999994,date '2026-12-05'),
('calorie_supply','NPL',2024,2927.0898,2023,2919,8.089800000000196,date '2026-12-05'),
('conflict_deaths','NPL',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','NPL',2025,5276,2024,5047,229,date '2026-12-05'),
('alcohol_per_capita','NPL',2020,1.06,2019,1.36,-0.30000000000000004,date '2026-12-05'),
('temperature_anomaly','NPL',2025,0.96,2024,0.87,0.08999999999999997,date '2026-12-05'),
('earthquake_deaths','NPL',2023,159,2022,6,153,date '2026-12-05'),
('disaster_deaths','NPL',2025,89,2024,379,-290,date '2026-12-05'),
('homicide_rate_per_100k','ISR',2022,1.63,2021,1.93,-0.30000000000000004,date '2026-12-05'),
('calorie_supply','ISR',2024,3862.012,2023,3753,109.01200000000017,date '2026-12-05'),
('conflict_deaths','ISR',2026,33,2025,36,-3,date '2026-12-05'),
('gdp_per_capita','ISR',2025,48196,2024,47388,808,date '2026-12-05'),
('alcohol_per_capita','ISR',2020,2.84,2019,3.01,-0.16999999999999993,date '2026-12-05'),
('temperature_anomaly','ISR',2025,1.03,2024,1.23,-0.19999999999999996,date '2026-12-05'),
('earthquake_deaths','ISR',1927,268,1903,20,248,date '2026-12-05'),
('disaster_deaths','ISR',2025,0,2020,7,-7,date '2026-12-05'),
('homicide_rate_per_100k','DNK',2023,0.84,2022,0.98,-0.14,date '2026-12-05'),
('calorie_supply','DNK',2024,3660.556,2023,3733,-72.44399999999996,date '2026-12-05'),
('conflict_deaths','DNK',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','DNK',2025,72723,2024,71034,1689,date '2026-12-05'),
('alcohol_per_capita','DNK',2020,9.49,2019,9.4,0.08999999999999986,date '2026-12-05'),
('temperature_anomaly','DNK',2025,0.93,2024,1.01,-0.07999999999999996,date '2026-12-05'),
('disaster_deaths','DNK',2025,22,2024,174,-152,date '2026-12-05'),
('homicide_rate_per_100k','KOR',2023,0.48,2022,0.5,-0.020000000000000018,date '2026-12-05'),
('calorie_supply','KOR',2024,3424.9502,2023,3430,-5.049799999999777,date '2026-12-05'),
('conflict_deaths','KOR',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','KOR',2025,55697,2024,55070,627,date '2026-12-05'),
('alcohol_per_capita','KOR',2020,7.79,2019,8.19,-0.39999999999999947,date '2026-12-05'),
('temperature_anomaly','KOR',2025,0.99,2024,1.76,-0.77,date '2026-12-05'),
('earthquake_deaths','KOR',2016,1,1664,50,-49,date '2026-12-05'),
('disaster_deaths','KOR',2025,62,2024,27,35,date '2026-12-05'),
('homicide_rate_per_100k','AUT',2023,0.88,2022,0.87,0.010000000000000009,date '2026-12-05'),
('calorie_supply','AUT',2024,3751.4377,2023,3755,-3.56230000000005,date '2026-12-05'),
('conflict_deaths','AUT',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','AUT',2025,63970,2024,63787,183,date '2026-12-05'),
('alcohol_per_capita','AUT',2020,11.51,2019,11.97,-0.46000000000000085,date '2026-12-05'),
('temperature_anomaly','AUT',2025,0.94,2024,1.9,-0.96,date '2026-12-05'),
('earthquake_deaths','AUT',1998,1,1690,20,-19,date '2026-12-05'),
('disaster_deaths','AUT',2025,180,2024,1060,-880,date '2026-12-05'),
('homicide_rate_per_100k','MMR',2023,2.58,2022,3.9,-1.3199999999999998,date '2026-12-05'),
('calorie_supply','MMR',2024,2863.6204,2023,2809,54.62039999999979,date '2026-12-05'),
('conflict_deaths','MMR',2026,1377,2025,2309,-932,date '2026-12-05'),
('gdp_per_capita','MMR',2025,5137,2024,5276,-139,date '2026-12-05'),
('alcohol_per_capita','MMR',2020,1.93,2019,2.12,-0.19000000000000017,date '2026-12-05'),
('temperature_anomaly','MMR',2025,0.39,2024,0.76,-0.37,date '2026-12-05'),
('earthquake_deaths','MMR',2023,3,2017,2,1,date '2026-12-05'),
('disaster_deaths','MMR',2025,3846,2024,510,3336,date '2026-12-05'),
('homicide_rate_per_100k','RUS',2024,7.82,2021,6.77,1.0500000000000007,date '2026-12-05'),
('calorie_supply','RUS',2024,3530.21,2023,3528,2.2100000000000364,date '2026-12-05'),
('conflict_deaths','RUS',2026,446,2025,4420,-3974,date '2026-12-05'),
('gdp_per_capita','RUS',2025,42357,2024,41891,466,date '2026-12-05'),
('alcohol_per_capita','RUS',2020,10.53,2019,10.42,0.10999999999999943,date '2026-12-05'),
('temperature_anomaly','RUS',2025,1.18,2024,1.25,-0.07000000000000006,date '2026-12-05'),
('earthquake_deaths','RUS',2022,2,2008,13,-11,date '2026-12-05'),
('disaster_deaths','RUS',2025,0,2024,3,-3,date '2026-12-05'),
('homicide_rate_per_100k','PAK',2023,4.33,2022,4.08,0.25,date '2026-12-05'),
('calorie_supply','PAK',2024,2517.19,2023,2513,4.190000000000055,date '2026-12-05'),
('conflict_deaths','PAK',2026,3649,2025,3308,341,date '2026-12-05'),
('gdp_per_capita','PAK',2025,5617,2024,5502,115,date '2026-12-05'),
('alcohol_per_capita','PAK',2020,0.08,2019,0.1,-0.020000000000000004,date '2026-12-05'),
('temperature_anomaly','PAK',2025,1.04,2024,0.7,0.3400000000000001,date '2026-12-05'),
('earthquake_deaths','PAK',2021,42,2019,39,3,date '2026-12-05'),
('disaster_deaths','PAK',2025,1067,2024,1082,-15,date '2026-12-05'),
('calorie_supply','NRU',2024,2998.0742,2023,3082,-83.92579999999998,date '2026-12-05'),
('conflict_deaths','NRU',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','NRU',2025,12134,2024,11957,177,date '2026-12-05'),
('alcohol_per_capita','NRU',2020,2.79,2019,2.94,-0.1499999999999999,date '2026-12-05'),
('calorie_supply','GMB',2024,2383.2922,2023,2402,-18.707800000000134,date '2026-12-05'),
('conflict_deaths','GMB',2026,0,2025,0,0,date '2026-12-05'),
('gdp_per_capita','GMB',2025,3166,2024,3057,109,date '2026-12-05'),
('alcohol_per_capita','GMB',2020,0.61,2019,1.11,-0.5000000000000001,date '2026-12-05'),
('temperature_anomaly','GMB',2025,0.11,2024,0.47,-0.36,date '2026-12-05'),
('disaster_deaths','GMB',2025,9,2022,6,3,date '2026-12-05'),
('homicide_rate_per_100k','ARE',2022,0.69,2021,0.45,0.23999999999999994,date '2026-12-05'),
('calorie_supply','ARE',2024,3100.5786,2023,3125,-24.421400000000176,date '2026-12-05'),
('conflict_deaths','ARE',2026,15,2025,0,15,date '2026-12-05'),
('gdp_per_capita','ARE',2024,69701,2023,70239,-538,date '2026-12-05'),
('alcohol_per_capita','ARE',2020,2.08,2019,2.37,-0.29000000000000004,date '2026-12-05'),
('temperature_anomaly','ARE',2025,0.82,2024,0.98,-0.16000000000000003,date '2026-12-05'),
('disaster_deaths','ARE',2024,4,2017,0,4,date '2026-12-05')
on conflict (series_code, iso3, observed_on) do update set latest_year = excluded.latest_year, latest_value = excluded.latest_value, prior_year = excluded.prior_year, prior_value = excluded.prior_value, delta = excluded.delta;