-- A dated page for each topic, including topics that stay on top more than one day.
-- Requests are counted by path and day. No address, no precise location, no visitor record.

create table if not exists topic_trends (
  observed_on date not null,
  report_slug text not null references reports (slug),
  label text not null,
  days_on_record integer not null,
  streak integer not null,
  label_streak integer not null,
  trend_note text not null,
  fact_check text not null,
  primary key (observed_on, report_slug)
);

create table if not exists page_days (
  observed_on date not null,
  path text not null,
  country text not null default '',
  hits integer not null default 0,
  primary key (observed_on, path, country)
);

insert into topic_trends (
  observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check
)
values
  ('2026-11-25', 'cop31-and-temperature', 'COP31 closed without a pact', 1, 1, 1,
   'First recorded day for this page.',
   'The talks are not a temperature. The series is the anomaly from the 1991–2020 average. No 2026 temperature row was added.'),
  ('2026-11-25', 'global-conflict-2025', 'Battle deaths concentrated in a few wars', 1, 1, 1,
   'First recorded day for this page.',
   'The note names wars. The chart is the country-year battle-death series. 2026 stays preliminary.'),
  ('2026-11-28', 'palestine-battle-deaths', 'Strike on an MSF clinic in Gaza City', 1, 1, 1,
   'First recorded day for this page.',
   'The strike is one incident. It is not the 2025 battle-death total of 14,505, and it was not written into the 2026 cell of 1,157, which stays preliminary.'),
  ('2026-11-28', 'global-conflict-2025', 'Several wars in the same day’s headlines', 2, 2, 1,
   'On the timeline for 2 recorded days. The label changed.',
   'Myanmar strikes, settler attacks, and a ship hijacking are separate events. None of those counts were added to the battle-death series.'),
  ('2026-11-28', 'sudan-battle-deaths', 'Sudan named a highest-concern hunger hotspot', 1, 1, 1,
   'First recorded day for this page.',
   'The FAO and WFP warning is about hunger. This page’s series is battle deaths, not a hunger census.'),
  ('2026-11-28', 'calorie-supply', 'FAO and WFP add hunger hotspots', 1, 1, 1,
   'First recorded day for this page.',
   'Calorie supply is not acute food insecurity. Palestine has no calorie row. None was estimated.'),
  ('2026-11-28', 'yemen-battle-deaths', 'Yemen named in the hunger warning', 1, 1, 1,
   'First recorded day for this page.',
   'The hunger list and the Balhaf hijacking are not the battle-death series. The 2026 conflict cell stays preliminary.'),
  ('2026-11-28', 'cop31-and-temperature', 'El Niño floods in Peru and Ecuador', 2, 2, 1,
   'On the timeline for 2 recorded days. The label changed from the climate talks to the floods.',
   'Floods are not the temperature-anomaly series. No 2026 temperature row was published, so none was added.'),
  ('2026-11-28', 'ukraine-battle-deaths', 'Ukraine still covered, not the lead', 1, 1, 1,
   'First recorded day for this page.',
   'Coverage of the war is not a new battle-death total. The chart stays the published series.'),
  ('2026-11-29', 'global-conflict-2025', 'Kunar', 3, 3, 1,
   'On the timeline for 3 recorded days, from 25 November through today. The Kunar label is new. The page was not replaced.',
   'The BBC and an Al Jazeera English post both say 10 students killed and about 110 injured beside a school in Asadabad. That is an incident. Afghanistan’s 2026 battle-death cell is 743 and is preliminary. The 2025 cell is 330. The 10 were not added.'),
  ('2026-11-29', 'palestine-battle-deaths', 'Gaza', 2, 2, 1,
   'On the timeline for 2 recorded days. The label changed from the clinic strike to Gaza. The page stayed.',
   'Battle deaths are the same measure as this series. Palestine’s 2025 total is 14,505. The 2026 cell is 1,157 and stays preliminary. The clinic strike is not that year total.')
on conflict (observed_on, report_slug) do update set
  label = excluded.label,
  days_on_record = excluded.days_on_record,
  streak = excluded.streak,
  label_streak = excluded.label_streak,
  trend_note = excluded.trend_note,
  fact_check = excluded.fact_check;
