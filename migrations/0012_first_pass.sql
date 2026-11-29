-- First automation pass, 29 November 2026.
-- Two press counts of the Kunar blast do not match. Neither enters the series.
-- A social post names a death in Khan Younis. It stays a post.

update topic_context
set value_text = 'BBC: 10 killed, 110 injured. Reuters: 7 killed, up to 99 injured.',
    note = 'The two press counts of the same incident do not match. Neither was written into the battle-death series.'
where observed_on = date '2026-11-29'
  and report_slug = 'global-conflict-2025';

update interest_findings
set summary = 'The story still leading is the explosion beside a school in Asadabad, Kunar, on 28 November. The BBC says at least 10 students killed and 110 injured. Reuters, citing the same ministry, says 7 students killed and up to 99 injured. The counts do not match. Neither was added to the battle-death series.'
where observed_on = date '2026-11-29'
  and topic = 'Kunar school blast leads the new day';

update topic_trends
set fact_check = 'Reuters says 7 students killed and up to 99 injured. The BBC says at least 10 killed and 110 injured. Both cite the Taliban interior ministry. The counts do not match, so neither was chosen. Afghanistan''s 2026 battle-death cell is 743 and is preliminary. The 2025 cell is 330. The incident was not added.'
where observed_on = date '2026-11-29'
  and report_slug = 'global-conflict-2025';

update topic_trends
set fact_check = 'Battle deaths are the same measure as this series. Palestine''s 2025 total is 14,505. The 2026 cell is 1,157 and stays preliminary. A social post on 29 November reports one death in Khan Younis. That death was not added to the year cell.'
where observed_on = date '2026-11-29'
  and report_slug = 'palestine-battle-deaths';

update series_index
set quality_note = 'Checked again. 2026 stays preliminary. The Kunar counts, 7 and 10, were not merged in.'
where observed_on = date '2026-11-29'
  and series_code = 'conflict_deaths';

insert into interest_findings (
  observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel
)
values (
  '2026-11-29', 'Khan Younis death reported on social feeds', 'conflict',
  'Al Jazeera English posted that a Palestinian died of wounds from an air strike on al-Mawasi in Khan Younis early on 29 November, according to the Nasser Medical Complex. That is one reported death. It was not added to the battle-death series.',
  'from:AJEnglish Khan Younis 29 November 2026', 40,
  'https://x.com/AJEnglish/status/2126932338005123187',
  'palestine-battle-deaths', 'shipped', 'social'
)
on conflict (observed_on, topic) do update set
  summary = excluded.summary,
  source_url = excluded.source_url,
  channel = excluded.channel,
  pipeline_status = excluded.pipeline_status;

insert into report_links (
  report_id, kind, title, url, author, account, published_on, excerpt,
  relevance, relevance_reason, bias_author, bias_account, bias_post
)
select r.id, 'social',
  'Al Jazeera English on a death in Khan Younis',
  'https://x.com/AJEnglish/status/2126932338005123187',
  'Al Jazeera English', 'AJEnglish', date '2026-11-29',
  'A Palestinian has died of wounds sustained in an air strike on al-Mawasi, according to the Nasser Medical Complex.',
  70,
  'A public social post on the same day as the Gaza page. It is one reported death, not the year total.',
  'Unrated', 'Unrated', 'Unrated'
from reports r
where r.slug = 'palestine-battle-deaths'
on conflict (report_id, url) do update set
  excerpt = excluded.excerpt,
  relevance_reason = excluded.relevance_reason;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values
  ('2026-11-29', 'Kunar school blast', 'conflict_deaths', 'Reuters',
   'https://www.reuters.com/world/asia-pacific/explosion-reported-school-afghanistan-official-says-2026-11-28/',
   'rejected',
   'An incident count, and it disagrees with the BBC count of the same blast. Not a country-year table.'),
  ('2026-11-29', 'Myanmar airstrikes', null, 'BBC Global News Podcast',
   'https://www.bbc.com/audio/brand/p02nq0gn',
   'rejected',
   'A podcast headline, not a published country-year table. No figure was imported.')
on conflict (observed_on, topic, source_url) do update set
  decision = excluded.decision,
  reason = excluded.reason;
