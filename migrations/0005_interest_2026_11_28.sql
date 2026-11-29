-- Public-interest pass for 28 November 2026.
-- Inserts findings and re-ranks reports. Does not delete a report, a finding, a link, or a person.
-- Older findings from 25 November stay. Rank is attention today, not a new statistic.

insert into interest_findings (
  observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status
)
values
  ('2026-11-28', 'Strike on an MSF clinic in Gaza City', 'conflict',
   'On 28 November, coverage leads with an Israeli strike that Médecins Sans Frontières says killed two of its staff at a Gaza City clinic. Israel says the men were Hamas members. The page still shows the 2025 battle-death total, which is not a count of this strike.',
   'Gaza MSF clinic strike 28 November 2026', 100,
   'https://www.theguardian.com/world/2026/nov/28/medecins-sans-frontieres-staff-killed-gaza-israeli-strike',
   'palestine-battle-deaths', 'shipped'),
  ('2026-11-28', 'Several wars in the same day’s headlines', 'conflict',
   'The same day’s public record also includes Myanmar military airstrikes, settler attacks in the West Bank, and a ship hijacking off Yemen. Those are separate events. The chart is the 2025 country-year battle-death ranking, not a tally of 28 November.',
   'armed conflicts 28 November 2026', 98,
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_28',
   'global-conflict-2025', 'shipped'),
  ('2026-11-28', 'Sudan named a highest-concern hunger hotspot', 'conflict',
   'FAO and WFP, in a 27 November release still circulating the next day, name Sudan among the highest-concern hunger hotspots and identify a famine risk in parts of North Darfur and South Kordofan. The chart remains the 2025 battle-death total. It is not a hunger census.',
   'Sudan hunger hotspot famine risk November 2026', 96,
   'https://www.fao.org/newsroom/detail/el-nino-adds-new-hunger-hotspots-as-conflict-continues-to-drive-risk-of-famine-warn-fao-and-wfp/',
   'sudan-battle-deaths', 'shipped'),
  ('2026-11-28', 'FAO and WFP add hunger hotspots', 'diet',
   'The same release expects acute food insecurity to worsen in 16 hotspots from December 2026 to May 2027. Highest concern: Sudan, South Sudan, Somalia, parts of Nigeria, and Yemen. This page’s series is average calorie supply, which can be high where people are still hungry.',
   'FAO WFP hunger hotspots December 2026', 94,
   'https://www.fao.org/newsroom/detail/el-nino-adds-new-hunger-hotspots-as-conflict-continues-to-drive-risk-of-famine-warn-fao-and-wfp/',
   'calorie-supply', 'shipped'),
  ('2026-11-28', 'Yemen named in the hunger warning', 'conflict',
   'Yemen is on the FAO and WFP list of highest concern. A separate 28 November item, a hijacking off Balhaf, is piracy, not a battle-death count. The 2026 conflict figure on this page stays marked preliminary.',
   'Yemen hunger hotspot November 2026', 88,
   'https://www.fao.org/newsroom/detail/el-nino-adds-new-hunger-hotspots-as-conflict-continues-to-drive-risk-of-famine-warn-fao-and-wfp/',
   'yemen-battle-deaths', 'shipped'),
  ('2026-11-28', 'El Niño floods in Peru and Ecuador', 'climate',
   'The day’s climate coverage is flooding in northern Peru and coastal Ecuador, with forecasters keeping El Niño at extraordinary strength. That is rainfall, not a new temperature-anomaly reading. The COP31 talks are no longer the lead.',
   'El Niño floods Peru Ecuador 28 November 2026', 86,
   'https://www.theguardian.com/world/2026/nov/28/rivers-overflow-peru-ecuador-powerful-el-nino-drenches-region',
   'cop31-and-temperature', 'shipped'),
  ('2026-11-28', 'Ukraine still covered, not the lead', 'conflict',
   'Ukraine remains in the day’s briefs, including talks over an EU loan and the ongoing war. It is not the lead item on the 28 November public record. The chart is still the 2025 battle-death total.',
   'Ukraine war news 28 November 2026', 82,
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_28',
   'ukraine-battle-deaths', 'shipped')
on conflict (observed_on, topic) do update set
  summary = excluded.summary,
  search_query = excluded.search_query,
  priority = excluded.priority,
  source_url = excluded.source_url,
  report_slug = excluded.report_slug,
  pipeline_status = excluded.pipeline_status;

update reports as r
set priority = v.priority,
    as_of = date '2026-11-28',
    updated_at = now()
from (
  values
    ('palestine-battle-deaths', 100),
    ('global-conflict-2025', 98),
    ('sudan-battle-deaths', 96),
    ('calorie-supply', 94),
    ('yemen-battle-deaths', 88),
    ('cop31-and-temperature', 86),
    ('ukraine-battle-deaths', 82),
    ('homicide-rate', 74),
    ('income-per-person', 70),
    ('alcohol-consumption', 66)
) as v(slug, priority)
where r.slug = v.slug;

insert into report_links (
  report_id, kind, title, url, author, account, published_on, excerpt,
  relevance, relevance_reason, bias_author, bias_account, bias_post, bias_rater, bias_checked_on
)
select r.id, v.kind, v.title, v.url, v.author, null, v.published_on, v.excerpt,
       v.relevance, v.reason, 'Unrated', 'Unrated', 'Unrated', null, date '2026-11-28'
from reports r
join (
  values
    ('palestine-battle-deaths', 'article',
     'Two Médecins Sans Frontières staff killed by Israeli strike in Gaza, charity says',
     'https://www.theguardian.com/world/2026/nov/28/medecins-sans-frontieres-staff-killed-gaza-israeli-strike',
     'The Guardian', date '2026-11-28',
     'MSF says an Israeli strike killed two staff at a Gaza City clinic. Israel says the men were Hamas members.',
     94, 'This is the 28 November story that moved the report up the list.'),
    ('cop31-and-temperature', 'article',
     'Rivers overflow in Peru and Ecuador as powerful El Niño drenches region',
     'https://www.theguardian.com/world/2026/nov/28/rivers-overflow-peru-ecuador-powerful-el-nino-drenches-region',
     'The Guardian', date '2026-11-28',
     'Flooding in northern Peru and coastal Ecuador, with El Niño forecast to stay strong into February.',
     86, 'This is the day’s climate story. It is not a temperature measurement.'),
    ('calorie-supply', 'data',
     'El Niño adds new hunger hotspots as conflict continues to drive risk of famine',
     'https://www.fao.org/newsroom/detail/el-nino-adds-new-hunger-hotspots-as-conflict-continues-to-drive-risk-of-famine-warn-fao-and-wfp/',
     'FAO and WFP', date '2026-11-27',
     'Sixteen hunger hotspots from December 2026 to May 2027. Highest concern includes Sudan and Yemen.',
     90, 'Primary release behind the diet ranking. The chart is still calorie supply, not this warning.'),
    ('sudan-battle-deaths', 'data',
     'El Niño adds new hunger hotspots as conflict continues to drive risk of famine',
     'https://www.fao.org/newsroom/detail/el-nino-adds-new-hunger-hotspots-as-conflict-continues-to-drive-risk-of-famine-warn-fao-and-wfp/',
     'FAO and WFP', date '2026-11-27',
     'Sudan is named a highest-concern hotspot, with a famine risk identified in parts of Darfur and Kordofan.',
     88, 'Explains why Sudan stays high. It is not the battle-death source.'),
    ('yemen-battle-deaths', 'data',
     'El Niño adds new hunger hotspots as conflict continues to drive risk of famine',
     'https://www.fao.org/newsroom/detail/el-nino-adds-new-hunger-hotspots-as-conflict-continues-to-drive-risk-of-famine-warn-fao-and-wfp/',
     'FAO and WFP', date '2026-11-27',
     'Yemen remains a highest-concern hunger hotspot.',
     84, 'Explains the Yemen rank. The 2026 battle-death figure is still preliminary.')
) as v(slug, kind, title, url, author, published_on, excerpt, relevance, reason)
  on r.slug = v.slug
on conflict (report_id, url) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  relevance = excluded.relevance,
  relevance_reason = excluded.relevance_reason,
  published_on = excluded.published_on,
  bias_checked_on = excluded.bias_checked_on;

insert into report_people (report_id, name, role, source_title, source_url)
select r.id, 'Tedros Adhanom Ghebreyesus', 'Director-General of the World Health Organization',
       'Two Médecins Sans Frontières staff killed by Israeli strike in Gaza, charity says',
       'https://www.theguardian.com/world/2026/nov/28/medecins-sans-frontieres-staff-killed-gaza-israeli-strike'
from reports r
where r.slug = 'palestine-battle-deaths'
on conflict (report_id, name, source_url) do update set
  role = excluded.role,
  source_title = excluded.source_title;
