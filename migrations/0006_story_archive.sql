-- Archive of top stories and a gap log. Inserts only. Never delete a snapshot, a gap, or a finding.
-- 28 November 2026: calorie supply extended with years the FAO series had published. Palestine stays empty.

create table if not exists story_snapshots (
  id bigserial primary key,
  observed_on date not null,
  report_slug text not null references reports (slug),
  priority integer not null,
  note text not null,
  created_at timestamptz not null default now(),
  unique (observed_on, report_slug)
);

create table if not exists series_gaps (
  id bigserial primary key,
  observed_on date not null,
  series_code text not null,
  iso3 text not null default '',
  status text not null,
  note text not null,
  source_url text,
  created_at timestamptz not null default now(),
  unique (observed_on, series_code, iso3, status)
);

insert into story_snapshots (observed_on, report_slug, priority, note)
select date '2026-11-28', r.slug, r.priority, v.note
from reports r
join (
  values
    ('palestine-battle-deaths', 'Lead story. Battle deaths are present through the preliminary 2026 year. Calorie supply is not, and was not estimated.'),
    ('global-conflict-2025', 'Overview of the day''s wars. No new battle-death years were invented.'),
    ('sudan-battle-deaths', 'Hunger warning plus the war. Calorie supply for Sudan now includes 2023 and 2024 from the same FAO series.'),
    ('calorie-supply', 'Diet report. Newly published calorie years were appended. Older years were left as they were.'),
    ('yemen-battle-deaths', 'Named in the hunger warning. Yemen calorie supply now includes 2024. The 2026 battle-death year stays preliminary.'),
    ('cop31-and-temperature', 'El Niño floods are the climate story. Temperature for 2026 is not published, so it was not filled.'),
    ('ukraine-battle-deaths', 'Kept. Not the day''s lead. No series change.'),
    ('homicide-rate', 'Kept. No homicide table was the day''s lead, so the series was not rewritten.'),
    ('income-per-person', 'Kept. A bank failure is not GDP per person, so the series was not rewritten.'),
    ('alcohol-consumption', 'Kept. No alcohol story today.')
) as v(slug, note) on r.slug = v.slug
on conflict (observed_on, report_slug) do update set
  priority = excluded.priority,
  note = excluded.note;

insert into series_gaps (observed_on, series_code, iso3, status, note, source_url)
values
  ('2026-11-28', 'calorie_supply', '', 'filled',
   'Appended newly published FAO years, via Our World in Data, onto countries already in the series. Existing years were not replaced. 181 countries, 284 country-years, mostly 2024.',
   'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply'),
  ('2026-11-28', 'calorie_supply', 'PSE', 'open',
   'The FAO calorie-supply series used here has no Palestine entity. A wartime availability study is a different measure and was not copied in. Leave the cell empty until the same source publishes a row.',
   'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply'),
  ('2026-11-28', 'temperature_anomaly', '', 'open',
   '2026 temperature anomalies are not in the source yet. Do not estimate them from flood reports.',
   'https://ourworldindata.org/grapher/annual-temperature-anomalies')
on conflict (observed_on, series_code, iso3, status) do update set
  note = excluded.note,
  source_url = excluded.source_url;

update interest_findings
set summary = summary || ' The calorie series now includes 2024 where that FAO table has published it, including Sudan, Yemen, Peru, and Ecuador. Palestine has no row in the table, so none is estimated.'
where observed_on = date '2026-11-28'
  and topic = 'FAO and WFP add hunger hotspots'
  and summary not like '%Palestine has no row%';
