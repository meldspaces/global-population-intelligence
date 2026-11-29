-- Earthquake deaths from EM-DAT via Our World in Data. The 28 November 2026 magnitude is not this table.
-- Every published country-year is kept. A year the file omits stays empty.

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values (
  '2026-11-29',
  'Manhattan Beach earthquake',
  'earthquake_deaths',
  'EM-DAT via Our World in Data',
  'https://ourworldindata.org/grapher/earthquake-deaths',
  'added',
  'Country-year deaths from earthquakes, one definition, 115 countries, 1678 points, 1500–2024. Regions without an ISO code were left out. The magnitude 5.0 event on 28 November 2026 is not a row in this file, so it was not written in. A missing year was not stored as zero.'
)
on conflict (observed_on, topic, source_url) do update set
  decision = excluded.decision,
  series_code = excluded.series_code,
  reason = excluded.reason;

insert into series_index (
  observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note
) values (
  '2026-11-29', 'earthquake_deaths', 1500, 2024, 115, 1678, 14,
  'https://ourworldindata.org/grapher/earthquake-deaths',
  'Added from EM-DAT. Latest published year is 2024 and covers 14 countries. No 2026 row was estimated. The Manhattan Beach magnitude was not copied in.'
)
on conflict (observed_on, series_code) do update set
  min_year = excluded.min_year,
  max_year = excluded.max_year,
  countries = excluded.countries,
  points = excluded.points,
  latest_countries = excluded.latest_countries,
  quality_note = excluded.quality_note;

update reports
set series_codes = array['earthquake_deaths'],
    updated_at = now()
where slug = 'southern-california-earthquake';

update topic_context
set series_code = 'earthquake_deaths',
    aligned = false,
    note = 'EM-DAT earthquake deaths are the related annual table. The United States last published year in that file is 2023 and the value is 1. The 28 November 2026 magnitude was not written into the series. A year with no published earthquake stays empty.'
where observed_on = date '2026-11-29' and report_slug = 'southern-california-earthquake';

update topic_trends
set fact_check = fact_check || ' EM-DAT, via Our World in Data, records earthquake deaths by country and year through 2024. The United States value in 2023 is 1. That series has no 2026 row, and the magnitude was not added to it.'
where observed_on = date '2026-11-29' and report_slug = 'southern-california-earthquake'
  and fact_check not like '%EM-DAT%';

insert into report_links (
  report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason,
  bias_author, bias_account, bias_post
)
select r.id, 'data', 'Deaths from earthquakes',
  'https://ourworldindata.org/grapher/earthquake-deaths',
  'EM-DAT via Our World in Data', date '2026-10-21',
  'Annual deaths from earthquakes. The file runs through 2024. It does not contain the 28 November 2026 event.',
  90, 'The country-year table for this subject. Not the magnitude of one earthquake.',
  'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'southern-california-earthquake'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into country_trends (series_code, iso3, latest_year, latest_value, prior_year, prior_value, delta, observed_on)
values
('earthquake_deaths','AFG',2023,1508,2022,1075,433,date '2026-11-29'),
('earthquake_deaths','ALB',2024,1,2019,51,-50,date '2026-11-29'),
('earthquake_deaths','DZA',2014,6,2010,2,4,date '2026-11-29'),
('earthquake_deaths','ARG',2015,2,2010,2,0,date '2026-11-29'),
('earthquake_deaths','ARM',1988,25000,1931,2890,22110,date '2026-11-29'),
('earthquake_deaths','AUS',1989,12,null,null,null,date '2026-11-29'),
('earthquake_deaths','AUT',1998,1,1690,20,-19,date '2026-11-29'),
('earthquake_deaths','AZE',2018,1,2000,31,-30,date '2026-11-29'),
('earthquake_deaths','BGD',2003,2,1999,6,-4,date '2026-11-29'),
('earthquake_deaths','BRB',1831,3000,null,null,null,date '2026-11-29'),
('earthquake_deaths','BEL',1983,2,null,null,null,date '2026-11-29'),
('earthquake_deaths','BTN',2009,11,null,null,null,date '2026-11-29'),
('earthquake_deaths','BOL',1998,105,1994,5,100,date '2026-11-29'),
('earthquake_deaths','BIH',2022,1,2015,4,-3,date '2026-11-29'),
('earthquake_deaths','BRA',2007,1,1986,1,0,date '2026-11-29'),
('earthquake_deaths','BGR',1986,3,1928,127,-124,date '2026-11-29'),
('earthquake_deaths','BDI',2004,3,null,null,null,date '2026-11-29'),
('earthquake_deaths','CAN',2012,1,1988,2,-1,date '2026-11-29'),
('earthquake_deaths','CHL',2024,1,2019,4,-3,date '2026-11-29'),
('earthquake_deaths','CHN',2024,3,2023,151,-148,date '2026-11-29'),
('earthquake_deaths','COL',2024,1,2023,2,-1,date '2026-11-29'),
('earthquake_deaths','COG',2021,2,2008,47,-45,date '2026-11-29'),
('earthquake_deaths','CRI',2017,2,2012,2,0,date '2026-11-29'),
('earthquake_deaths','HRV',2020,9,1964,3,6,date '2026-11-29'),
('earthquake_deaths','CUB',1932,14,1766,40,-26,date '2026-11-29'),
('earthquake_deaths','CYP',1995,2,1953,40,-38,date '2026-11-29'),
('earthquake_deaths','CZE',2008,2,null,null,null,date '2026-11-29'),
('earthquake_deaths','DJI',1989,6,null,null,null,date '2026-11-29'),
('earthquake_deaths','DOM',2003,3,1984,5,-2,date '2026-11-29'),
('earthquake_deaths','ECU',2023,15,2022,2,13,date '2026-11-29'),
('earthquake_deaths','EGY',1995,11,1992,545,-534,date '2026-11-29'),
('earthquake_deaths','SLV',2019,1,2017,1,0,date '2026-11-29'),
('earthquake_deaths','ERI',1861,106,null,null,null,date '2026-11-29'),
('earthquake_deaths','ETH',1969,40,1961,160,-120,date '2026-11-29'),
('earthquake_deaths','FJI',1953,8,1840,40,-32,date '2026-11-29'),
('earthquake_deaths','FRA',1991,9,1967,1,8,date '2026-11-29'),
('earthquake_deaths','GEO',2002,5,1991,278,-273,date '2026-11-29'),
('earthquake_deaths','DEU',1510,2000,null,null,null,date '2026-11-29'),
('earthquake_deaths','GHA',1939,22,1862,3,19,date '2026-11-29'),
('earthquake_deaths','GRC',2021,1,2017,1,0,date '2026-11-29'),
('earthquake_deaths','GLP',2004,1,1897,6,-5,date '2026-11-29'),
('earthquake_deaths','GTM',2022,3,2017,5,-2,date '2026-11-29'),
('earthquake_deaths','GIN',1983,443,null,null,null,date '2026-11-29'),
('earthquake_deaths','HTI',2023,4,2022,2,2,date '2026-11-29'),
('earthquake_deaths','HND',2009,7,1982,3,4,date '2026-11-29'),
('earthquake_deaths','HUN',1956,2,1763,83,-81,date '2026-11-29'),
('earthquake_deaths','IND',2024,1,2021,2,-1,date '2026-11-29'),
('earthquake_deaths','IDN',2024,4,2023,6,-2,date '2026-11-29'),
('earthquake_deaths','IRN',2024,4,2023,3,1,date '2026-11-29'),
('earthquake_deaths','IRQ',1991,20,1864,100,-80,date '2026-11-29'),
('earthquake_deaths','ISR',1927,268,1903,20,248,date '2026-11-29'),
('earthquake_deaths','ITA',2017,36,2016,302,-266,date '2026-11-29'),
('earthquake_deaths','JAM',1907,1000,1780,300,700,date '2026-11-29'),
('earthquake_deaths','JPN',2024,549,2023,1,548,date '2026-11-29'),
('earthquake_deaths','KAZ',2009,1,1990,1,0,date '2026-11-29'),
('earthquake_deaths','KEN',1968,1,null,null,null,date '2026-11-29'),
('earthquake_deaths','KGZ',2008,74,1992,79,-5,date '2026-11-29'),
('earthquake_deaths','LBN',1956,148,1759,30000,-29852,date '2026-11-29'),
('earthquake_deaths','LBY',1963,300,null,null,null,date '2026-11-29'),
('earthquake_deaths','MDG',2017,2,null,null,null,date '2026-11-29'),
('earthquake_deaths','MWI',2009,4,1989,9,-5,date '2026-11-29'),
('earthquake_deaths','MYS',2015,18,1991,1,17,date '2026-11-29'),
('earthquake_deaths','MTQ',2007,1,1839,390,-389,date '2026-11-29'),
('earthquake_deaths','MEX',2022,5,2021,3,2,date '2026-11-29'),
('earthquake_deaths','MNG',1957,30,null,null,null,date '2026-11-29'),
('earthquake_deaths','MNE',1979,131,1968,1,130,date '2026-11-29'),
('earthquake_deaths','MAR',2023,2946,2016,1,2945,date '2026-11-29'),
('earthquake_deaths','MOZ',2006,4,null,null,null,date '2026-11-29'),
('earthquake_deaths','MMR',2023,3,2017,2,1,date '2026-11-29'),
('earthquake_deaths','NPL',2023,159,2022,6,153,date '2026-11-29'),
('earthquake_deaths','NLD',1992,1,null,null,null,date '2026-11-29'),
('earthquake_deaths','NCL',1875,26,null,null,null,date '2026-11-29'),
('earthquake_deaths','NZL',2016,2,2011,186,-184,date '2026-11-29'),
('earthquake_deaths','NIC',2016,1,2014,2,-1,date '2026-11-29'),
('earthquake_deaths','MKD',1983,12,1982,1,11,date '2026-11-29'),
('earthquake_deaths','PAK',2021,42,2019,39,3,date '2026-11-29'),
('earthquake_deaths','PAN',2003,2,1976,5,-3,date '2026-11-29'),
('earthquake_deaths','PNG',2024,5,2023,8,-3,date '2026-11-29'),
('earthquake_deaths','PER',2022,3,2021,1,2,date '2026-11-29'),
('earthquake_deaths','PHL',2023,14,2022,11,3,date '2026-11-29'),
('earthquake_deaths','POL',2024,1,2022,10,-9,date '2026-11-29'),
('earthquake_deaths','PRT',1998,10,1980,69,-59,date '2026-11-29'),
('earthquake_deaths','ROU',1991,2,1990,14,-12,date '2026-11-29'),
('earthquake_deaths','RUS',2022,2,2008,13,-11,date '2026-11-29'),
('earthquake_deaths','RWA',2021,32,2016,8,24,date '2026-11-29'),
('earthquake_deaths','LCA',1788,900,null,null,null,date '2026-11-29'),
('earthquake_deaths','WSM',2009,192,1917,2,190,date '2026-11-29'),
('earthquake_deaths','SRB',2010,2,2002,1,1,date '2026-11-29'),
('earthquake_deaths','SVN',2004,1,1895,7,-6,date '2026-11-29'),
('earthquake_deaths','SLB',2016,1,2013,10,-9,date '2026-11-29'),
('earthquake_deaths','ZAF',2018,7,2014,1,6,date '2026-11-29'),
('earthquake_deaths','KOR',2016,1,1664,50,-49,date '2026-11-29'),
('earthquake_deaths','SSD',1990,31,null,null,null,date '2026-11-29'),
('earthquake_deaths','ESP',2011,10,1997,2,8,date '2026-11-29'),
('earthquake_deaths','SDN',1993,2,null,null,null,date '2026-11-29'),
('earthquake_deaths','CHE',1855,1,1601,9,-8,date '2026-11-29'),
('earthquake_deaths','SYR',2024,2,1796,1500,-1498,date '2026-11-29'),
('earthquake_deaths','TWN',2024,20,2022,1,19,date '2026-11-29'),
('earthquake_deaths','TJK',2021,6,2015,2,4,date '2026-11-29'),
('earthquake_deaths','TZA',2019,1,2017,1,0,date '2026-11-29'),
('earthquake_deaths','THA',2014,1,null,null,null,date '2026-11-29'),
('earthquake_deaths','TON',1977,1,null,null,null,date '2026-11-29'),
('earthquake_deaths','TTO',2006,1,1888,1,0,date '2026-11-29'),
('earthquake_deaths','TUN',1957,13,1758,3000,-2987,date '2026-11-29'),
('earthquake_deaths','TUR',2024,1,2023,56705,-56704,date '2026-11-29'),
('earthquake_deaths','TKM',2000,11,1948,110000,-109989,date '2026-11-29'),
('earthquake_deaths','UGA',1994,9,1966,157,-148,date '2026-11-29'),
('earthquake_deaths','UKR',1927,11,null,null,null,date '2026-11-29'),
('earthquake_deaths','USA',2023,1,2022,2,-1,date '2026-11-29'),
('earthquake_deaths','URY',1542,14,null,null,null,date '2026-11-29'),
('earthquake_deaths','UZB',2011,14,1966,10,4,date '2026-11-29'),
('earthquake_deaths','VUT',2024,14,1999,10,4,date '2026-11-29'),
('earthquake_deaths','VEN',2018,5,2015,2,3,date '2026-11-29'),
('earthquake_deaths','WLF',1993,5,null,null,null,date '2026-11-29'),
('earthquake_deaths','YEM',1991,11,1982,2800,-2789,date '2026-11-29')
on conflict (series_code, iso3, observed_on) do update set
  latest_year = excluded.latest_year,
  latest_value = excluded.latest_value,
  prior_year = excluded.prior_year,
  prior_value = excluded.prior_value,
  delta = excluded.delta;
