-- Index every series, and record where a topic came from.
-- Older index rows stay. A later check inserts a new day.

alter table interest_findings
  add column if not exists channel text not null default 'press';

create index if not exists interest_findings_channel_idx
  on interest_findings (channel, observed_on desc);

create table if not exists series_index (
  observed_on date not null,
  series_code text not null,
  min_year integer not null,
  max_year integer not null,
  countries integer not null,
  points integer not null,
  latest_countries integer not null,
  source_url text not null,
  quality_note text not null,
  primary key (observed_on, series_code)
);

insert into series_index (
  observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note
)
values
  ('2026-11-29', 'homicide_rate_per_100k', 1990, 2024, 199, 4206, 10,
   'https://ourworldindata.org/grapher/homicide-rate-unodc',
   'Checked. Latest published year is 2024 and covers 10 countries. No 2025 row was estimated.'),
  ('2026-11-29', 'calorie_supply', 1274, 2024, 192, 10605, 181,
   'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply',
   'Checked. Published historical rows stay, including years before 1900. Palestine still has no row.'),
  ('2026-11-29', 'conflict_deaths', 1989, 2026, 197, 7486, 197,
   'https://ourworldindata.org/grapher/deaths-in-armed-conflicts-by-country',
   'Checked. 2026 stays preliminary. The Kunar death count was not merged in.'),
  ('2026-11-29', 'gdp_per_capita', 1990, 2025, 198, 6959, 184,
   'https://ourworldindata.org/grapher/gdp-per-capita-worldbank',
   'Checked. Through 2025. A bank-failure headline was not mixed into the series.'),
  ('2026-11-29', 'alcohol_per_capita', 2000, 2020, 187, 3891, 185,
   'https://ourworldindata.org/grapher/total-alcohol-consumption-per-capita-litres-of-pure-alcohol',
   'Checked. The source file ends in 2020. No later year was estimated.'),
  ('2026-11-29', 'temperature_anomaly', 1940, 2025, 193, 16598, 193,
   'https://ourworldindata.org/grapher/annual-temperature-anomalies',
   'Checked. 2025 is published. 2026 stays empty.')
on conflict (observed_on, series_code) do update set
  min_year = excluded.min_year,
  max_year = excluded.max_year,
  countries = excluded.countries,
  points = excluded.points,
  latest_countries = excluded.latest_countries,
  source_url = excluded.source_url,
  quality_note = excluded.quality_note;

insert into interest_findings (
  observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel
)
values (
  '2026-11-29', 'Kunar blast on social feeds', 'conflict',
  'Al Jazeera English posted that at least 10 middle-school children were killed and about 110 injured when mining dynamite exploded beside a school in Asadabad. The post matches the press count. It is not a battle-death series, so the warehouse was not changed.',
  'from:AJEnglish Kunar school 28 November 2026', 40,
  'https://x.com/AJEnglish/status/2126790913926279584',
  'global-conflict-2025', 'shipped', 'social'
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
  'Al Jazeera English on the Asadabad school blast',
  'https://x.com/AJEnglish/status/2126790913926279584',
  'Al Jazeera English', 'AJEnglish', date '2026-11-28',
  'At least 10 middle schoolchildren were killed and around 110 injured.',
  72,
  'A public social post of the same incident already cited from the BBC. It does not replace the series.',
  'Unrated', 'Unrated', 'Unrated'
from reports r
where r.slug = 'global-conflict-2025'
on conflict (report_id, url) do update set
  excerpt = excluded.excerpt,
  relevance = excluded.relevance,
  relevance_reason = excluded.relevance_reason;
