-- First daily pass. 29 November 2026 is the start date.
-- Inserts only. The 25 and 28 November rows stay.

insert into interest_findings (
  observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status
)
values
  ('2026-11-29', 'Kunar school blast leads the new day', 'conflict',
   'As 29 November begins, the Wikipedia day page has no items yet. The story still leading is an explosion beside a school in Asadabad, Kunar, on 28 November. The BBC reports 10 students killed and 110 injured. Officials blame negligence at a mining explosives depot. That is not a battle-death count, so it is not added to the series.',
   'Afghanistan Kunar school explosion 29 November 2026', 100,
   'https://www.bbc.co.uk/news/articles/ckp80jyz6dl8o',
   'global-conflict-2025', 'shipped'),
  ('2026-11-29', 'Gaza remains the series-backed war', 'conflict',
   'The 28 November strike on an MSF clinic in Gaza City is still the armed-conflict item with a matching series. The page keeps the warehouse battle-death figure. It is not a count of that strike, and the 2026 year stays preliminary.',
   'Gaza conflict 29 November 2026', 98,
   'https://www.theguardian.com/world/2026/nov/28/medecins-sans-frontieres-staff-killed-gaza-israeli-strike',
   'palestine-battle-deaths', 'shipped')
on conflict (observed_on, topic) do update set
  summary = excluded.summary,
  search_query = excluded.search_query,
  priority = excluded.priority,
  source_url = excluded.source_url,
  report_slug = excluded.report_slug,
  pipeline_status = excluded.pipeline_status;

update reports as r
set priority = v.priority,
    as_of = date '2026-11-29',
    updated_at = now()
from (
  values
    ('global-conflict-2025', 100),
    ('palestine-battle-deaths', 98),
    ('yemen-battle-deaths', 90),
    ('sudan-battle-deaths', 88),
    ('calorie-supply', 84),
    ('cop31-and-temperature', 80),
    ('ukraine-battle-deaths', 76),
    ('homicide-rate', 70),
    ('income-per-person', 66),
    ('alcohol-consumption', 62)
) as v(slug, priority)
where r.slug = v.slug;

insert into story_snapshots (observed_on, report_slug, priority, note)
select date '2026-11-29', r.slug, r.priority, v.note
from reports r
join (
  values
    ('global-conflict-2025', 'First place on the start date. The Kunar blast is the public lead and is not in the battle-death series.'),
    ('palestine-battle-deaths', 'Still the war with a matching series. Rank moved, the report stayed.'),
    ('yemen-battle-deaths', 'Kept. Hijacking and hunger items from 28 November were not a new series.'),
    ('sudan-battle-deaths', 'Kept. No new Sudan table today.'),
    ('calorie-supply', 'Kept. No new FAO file today.'),
    ('cop31-and-temperature', 'Kept. No 2026 temperature row was published.'),
    ('ukraine-battle-deaths', 'Kept. Not the lead.'),
    ('homicide-rate', 'Kept. No homicide table was the lead.'),
    ('income-per-person', 'Kept. The Indiana bank failure is not GDP per person.'),
    ('alcohol-consumption', 'Kept. No alcohol story today.')
) as v(slug, note) on r.slug = v.slug
on conflict (observed_on, report_slug) do update set
  priority = excluded.priority,
  note = excluded.note;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values (
  '2026-11-29', 'Kunar school blast', 'conflict_deaths',
  'BBC News report of a mining-depot explosion',
  'https://www.bbc.co.uk/news/articles/ckp80jyz6dl8o',
  'rejected',
  'Incident report, not the UCDP battle-death series. Ten deaths are not added to Afghanistan 2026. The existing preliminary cell is left as published.'
)
on conflict (observed_on, topic, source_url) do update set
  decision = excluded.decision,
  reason = excluded.reason;

insert into report_links (
  report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason,
  bias_author, bias_account, bias_post
)
select r.id, 'article',
  'Afghanistan explosion kills 10 students and injures more than 100, official says',
  'https://www.bbc.co.uk/news/articles/ckp80jyz6dl8o',
  'Jacob Phillips and Mahfouz Zubaide',
  date '2026-11-28',
  'Officials say the blast beside a school in Asadabad came from a mining explosives depot.',
  90,
  'Names the place, the date, and the casualty figures the finding relies on. It is not a statistical series.',
  'Unrated', 'Unrated', 'Unrated'
from reports r
where r.slug = 'global-conflict-2025'
on conflict (report_id, url) do update set
  excerpt = excluded.excerpt,
  relevance = excluded.relevance,
  relevance_reason = excluded.relevance_reason;

insert into report_people (report_id, name, role, source_title, source_url)
select r.id,
  'Abdul Mateen Qani',
  'Spokesperson, Taliban interior ministry, quoted on the cause of the blast',
  'Afghanistan explosion kills 10 students and injures more than 100, official says',
  'https://www.bbc.co.uk/news/articles/ckp80jyz6dl8o'
from reports r
where r.slug = 'global-conflict-2025'
on conflict (report_id, name, source_url) do nothing;
