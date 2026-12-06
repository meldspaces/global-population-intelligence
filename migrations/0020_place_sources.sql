-- Country to city, stored from sources over time. A city is a name in a source, not a guessed rate.
-- No row is deleted. A later day can add a city under a country already recorded.

create table if not exists place_sources (
  id bigserial primary key,
  observed_on date not null,
  report_slug text not null references reports (slug),
  iso3 text not null,
  place_name text not null,
  place_level text not null,
  source_url text,
  note text not null,
  unique (observed_on, report_slug, iso3, place_name)
);

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
select c.observed_on, c.report_slug, c.focus_iso, c.focus_iso, 'country', c.source_url,
       'Country named by that day''s source. No city rate is stored until a source names a city.'
from topic_context c
where c.focus_iso is not null
on conflict (observed_on, report_slug, iso3, place_name) do nothing;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values
  ('2026-11-28', 'palestine-battle-deaths', 'PSE', 'Gaza City', 'city',
   'https://www.theguardian.com/world/2026/nov/28/medecins-sans-frontieres-staff-killed-gaza-israeli-strike',
   'The Guardian reports the clinic strike in Gaza City. No city table was imported.'),
  ('2026-11-30', 'palestine-battle-deaths', 'PSE', 'Khan Yunis', 'city',
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30',
   'Shelling was reported in Khan Yunis. The deaths were not written into a series.'),
  ('2026-11-30', 'palestine-battle-deaths', 'PSE', 'Az-Zawayda', 'city',
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30',
   'A separate drone strike was reported in Az-Zawayda. Not combined with Khan Yunis.'),
  ('2026-11-29', 'southern-california-earthquake', 'USA', 'Manhattan Beach', 'city',
   'https://earthquake.usgs.gov/earthquakes/eventpage/ci41581136',
   'USGS places the magnitude 5 event near Manhattan Beach. It is not an earthquake-deaths cell.'),
  ('2026-11-30', 'alaska-earthquake', 'USA', 'Aleutian Islands', 'region',
   'https://www.aa.com.tr/en/world/morning-briefing-nov-30-2026/4142481',
   'The magnitude 7.4 event was reported off the Aleutians. No city toll was published.'),
  ('2026-11-30', 'houthi-asir-attack', 'SAU', 'Asir', 'region',
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_November_30',
   'The missile was reported in Asir. The toll of 60 was not imported.'),
  ('2026-12-01', 'ukraine-battle-deaths', 'UKR', 'Kyiv', 'city',
   'https://www.justsecurity.org/166351/early-edition-december-1-2026/',
   'Strikes were reported in Kyiv. The tolls do not agree and were not imported.'),
  ('2026-12-02', 'ukraine-battle-deaths', 'UKR', 'Kharkiv', 'city',
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2',
   'A bus station strike was reported in Kharkiv, separate from the Kyiv toll.'),
  ('2026-12-02', 'ukraine-battle-deaths', 'UKR', 'Kyiv', 'city',
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2',
   'A drone attack was reported in Kyiv the same day. It was not added to the Kharkiv count.'),
  ('2026-12-01', 'kim-beijing', 'CHN', 'Beijing', 'city',
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_1',
   'The visit was reported in Beijing. No trade figure was imported.'),
  ('2026-12-02', 'papua-unrest', 'IDN', 'Jayapura', 'city',
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2',
   'Clashes were reported in Jayapura. The toll was not imported.'),
  ('2026-12-02', 'papua-unrest', 'IDN', 'Paniai', 'region',
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2',
   'Clashes were also reported in Paniai Regency. Not merged into Jayapura.'),
  ('2026-12-02', 'kenya-turkana-oil', 'KEN', 'Turkana', 'region',
   'https://en.wikipedia.org/wiki/Portal:Current_events/2026_December_2',
   'Production was reported in Turkana County. The barrel target was not written into GDP.'),
  ('2026-12-04', 'sarov-accident', 'RUS', 'Sarov', 'city',
   'https://www.nbcnews.com/world/russia/russian-nuclear-research-center-sarov-nizhny-novgorod-emergency-fire-rcna612771',
   'Five deaths were reported in Sarov. They were not added to disaster deaths.'),
  ('2026-12-04', 'myanmar-icj-protests', 'MMR', 'Yangon', 'city',
   'https://www.aljazeera.com/news/2026/12/4/nationalist-protesters-in-myanmar-rally-against-un-courts-genocide-ruling',
   'A rally was reported in Yangon. No crowd size was imported.'),
  ('2026-12-04', 'myanmar-icj-protests', 'MMR', 'Mandalay', 'city',
   'https://www.aljazeera.com/news/2026/12/4/nationalist-protesters-in-myanmar-rally-against-un-courts-genocide-ruling',
   'A rally was reported in Mandalay the same day. No crowd size was imported.'),
  ('2026-12-05', 'reko-diq-attack', 'PAK', 'Reko Diq', 'site',
   'https://www.bbc.com/news/articles/cm782xw1dw56o',
   'The attack was at the Reko Diq mine. The toll of eight was not imported.'),
  ('2026-12-05', 'abu-dhabi-grand-prix', 'ARE', 'Abu Dhabi', 'city',
   'https://www.roadandtrack.com/news/a74619906/isack-hadjar-first-f1-pole-abu-dhabi/',
   'The pole was reported in Abu Dhabi. It is not a population figure.'),
  ('2026-12-05', 'fort-hood-execution', 'USA', 'Fort Hood', 'site',
   'https://www.bbc.com/news/articles/cv8e0507432jo',
   'The execution was reported for the Fort Hood shooting. The 2009 toll was not rewritten.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;
