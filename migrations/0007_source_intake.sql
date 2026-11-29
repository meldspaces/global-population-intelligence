-- One row per source the daily pass considers. Decisions are kept. Nothing here is deleted.
-- A topic may point at a subject. It may not decide which countries or years survive.

create table if not exists source_intake (
  id bigserial primary key,
  observed_on date not null,
  topic text not null,
  series_code text,
  source_name text not null,
  source_url text not null,
  decision text not null,
  reason text not null,
  created_at timestamptz not null default now(),
  unique (observed_on, topic, source_url)
);

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values
  ('2026-11-28', 'Hunger warning and El Niño floods', 'calorie_supply',
   'Our World in Data, from FAO',
   'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply',
   'added',
   'Same calorie-supply definition for every country already in the series. Newly published years were appended, including Sudan, Yemen, Peru, and Ecuador. Countries the file does not cover were not invented. Palestine has no entity in this file, so that cell stays empty.'),
  ('2026-11-28', 'Gaza clinic strike', 'calorie_supply',
   'Wartime caloric-availability studies are not the FAO food-balance series',
   'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply',
   'rejected',
   'A different measure. Not copied into calorie supply. The conflict page keeps battle deaths only.')
on conflict (observed_on, topic, source_url) do update set
  decision = excluded.decision,
  reason = excluded.reason;
