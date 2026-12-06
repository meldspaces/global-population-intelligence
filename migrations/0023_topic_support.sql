-- Supporting series for topics that had no table, or only the annual conflict table.
-- Refugee origin is context. Incident counts are not written into it.

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values (
  '2026-12-05',
  'Refugees by country of origin',
  'refugee_origin',
  'UNHCR via Our World in Data',
  'https://ourworldindata.org/grapher/refugee-population-by-country-or-territory-of-origin',
  'added',
  'Supports war and departure topics. 213 countries, 7415 points, 1960–2025. Not the asylum stock. No incident toll was imported.'
)
on conflict (observed_on, topic, source_url) do update set decision = excluded.decision, reason = excluded.reason;

insert into series_index (observed_on, series_code, min_year, max_year, countries, points, latest_countries, source_url, quality_note)
values (
  '2026-12-05', 'refugee_origin', 1960, 2025, 213, 7415, 205,
  'https://ourworldindata.org/grapher/refugee-population-by-country-or-territory-of-origin',
  'Added as context for conflict and departure topics. Latest year 2025 covers 205 countries.'
)
on conflict (observed_on, series_code) do update set
  min_year = excluded.min_year, max_year = excluded.max_year, countries = excluded.countries,
  points = excluded.points, latest_countries = excluded.latest_countries, quality_note = excluded.quality_note;

update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'global-conflict-2025';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'global-conflict-2025' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'ukraine-battle-deaths';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'ukraine-battle-deaths' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'sudan-battle-deaths';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'sudan-battle-deaths' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'palestine-battle-deaths';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'palestine-battle-deaths' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'yemen-battle-deaths';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'yemen-battle-deaths' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'myanmar-airstrikes';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'myanmar-airstrikes' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'darfur-farmer-clashes';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'darfur-farmer-clashes' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'hasakah-bombing';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'hasakah-bombing' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'niger-attacks';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'niger-attacks' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'yemen-target-strikes';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'yemen-target-strikes' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'papua-unrest';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'papua-unrest' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'uganda-congo-withdrawal';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'uganda-congo-withdrawal' and series_code is null;
update reports set series_codes = array['conflict_deaths','refugee_origin'], updated_at = now() where slug = 'uae-sudan-talks';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'uae-sudan-talks' and series_code is null;
update reports set series_codes = array['refugee_origin','refugee_asylum'], updated_at = now() where slug = 'senegal-migrant-boat';

update topic_context set series_code = 'refugee_origin', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'senegal-migrant-boat' and series_code is null;
update reports set series_codes = array['conflict_deaths'], updated_at = now() where slug = 'colombia-villavicencio';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'colombia-villavicencio' and series_code is null;
update reports set series_codes = array['conflict_deaths'], updated_at = now() where slug = 'houthi-asir-attack';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'houthi-asir-attack' and series_code is null;
update reports set series_codes = array['conflict_deaths'], updated_at = now() where slug = 'ras-tanura';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'ras-tanura' and series_code is null;
update reports set series_codes = array['conflict_deaths'], updated_at = now() where slug = 'riyadh-tower-strike';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'riyadh-tower-strike' and series_code is null;
update reports set series_codes = array['conflict_deaths'], updated_at = now() where slug = 'kuwait-drone-strike';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'kuwait-drone-strike' and series_code is null;
update reports set series_codes = array['conflict_deaths'], updated_at = now() where slug = 'iran-blockade';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'iran-blockade' and series_code is null;
update reports set series_codes = array['conflict_deaths'], updated_at = now() where slug = 'hormuz-mines';

update topic_context set series_code = 'conflict_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'hormuz-mines' and series_code is null;
update reports set series_codes = array['homicide_rate_per_100k'], updated_at = now() where slug = 'nigeria-niger-state';

update topic_context set series_code = 'homicide_rate_per_100k', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'nigeria-niger-state' and series_code is null;
update reports set series_codes = array['homicide_rate_per_100k'], updated_at = now() where slug = 'sinaloa-shooting';

update topic_context set series_code = 'homicide_rate_per_100k', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'sinaloa-shooting' and series_code is null;
update reports set series_codes = array['homicide_rate_per_100k'], updated_at = now() where slug = 'fort-hood-execution';

update topic_context set series_code = 'homicide_rate_per_100k', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'fort-hood-execution' and series_code is null;
update reports set series_codes = array['disaster_deaths'], updated_at = now() where slug = 'macys-parade-storm';

update topic_context set series_code = 'disaster_deaths', aligned = false,
  note = case when note is null or note = '' then 'Supporting table only. The day''s count was not imported.' else note end
where report_slug = 'macys-parade-storm' and series_code is null;

update topic_context
set series_code = 'refugee_origin', aligned = false,
    note = 'People recorded by country of origin are the closer stock for a departure. Refugees hosted in Senegal are the other line. The presumed deaths were written into neither.'
where report_slug = 'senegal-migrant-boat';

insert into country_trends (series_code, iso3, latest_year, latest_value, prior_year, prior_value, delta, observed_on) values
('refugee_origin','ABW',2025,0.0,2022,0.0,0.0,date '2026-12-05'),
('refugee_origin','AFG',2025,2671560.0,2024,5766586.0,-3095026.0,date '2026-12-05'),
('refugee_origin','AGO',2025,13433.0,2024,12545.0,888.0,date '2026-12-05'),
('refugee_origin','AIA',2025,0.0,2024,0.0,0.0,date '2026-12-05'),
('refugee_origin','ALB',2025,21447.0,2024,21875.0,-428.0,date '2026-12-05'),
('refugee_origin','AND',2025,5.0,2024,5.0,0.0,date '2026-12-05'),
('refugee_origin','ARE',2025,252.0,2024,261.0,-9.0,date '2026-12-05'),
('refugee_origin','ARG',2025,542.0,2024,464.0,78.0,date '2026-12-05'),
('refugee_origin','ARM',2025,15578.0,2024,15933.0,-355.0,date '2026-12-05'),
('refugee_origin','ATG',2025,97.0,2024,91.0,6.0,date '2026-12-05'),
('refugee_origin','AUS',2025,41.0,2024,31.0,10.0,date '2026-12-05'),
('refugee_origin','AUT',2025,33.0,2024,33.0,0.0,date '2026-12-05'),
('refugee_origin','AZE',2025,130983.0,2024,153154.0,-22171.0,date '2026-12-05'),
('refugee_origin','BDI',2025,318291.0,2024,322462.0,-4171.0,date '2026-12-05'),
('refugee_origin','BEL',2025,113.0,2024,93.0,20.0,date '2026-12-05'),
('refugee_origin','BEN',2025,1279.0,2024,1064.0,215.0,date '2026-12-05'),
('refugee_origin','BFA',2025,351209.0,2024,150081.0,201128.0,date '2026-12-05'),
('refugee_origin','BGD',2025,31862.0,2024,28473.0,3389.0,date '2026-12-05'),
('refugee_origin','BGR',2025,533.0,2024,498.0,35.0,date '2026-12-05'),
('refugee_origin','BHR',2025,267.0,2024,289.0,-22.0,date '2026-12-05'),
('refugee_origin','BHS',2025,1598.0,2024,1449.0,149.0,date '2026-12-05'),
('refugee_origin','BIH',2025,24653.0,2024,26821.0,-2168.0,date '2026-12-05'),
('refugee_origin','BLR',2025,19462.0,2024,17704.0,1758.0,date '2026-12-05'),
('refugee_origin','BLZ',2025,108.0,2024,104.0,4.0,date '2026-12-05'),
('refugee_origin','BMU',2025,6.0,2024,5.0,1.0,date '2026-12-05'),
('refugee_origin','BOL',2025,710.0,2024,612.0,98.0,date '2026-12-05'),
('refugee_origin','BRA',2025,6306.0,2024,5072.0,1234.0,date '2026-12-05'),
('refugee_origin','BRB',2025,577.0,2024,415.0,162.0,date '2026-12-05'),
('refugee_origin','BRN',2025,5.0,2024,0.0,5.0,date '2026-12-05'),
('refugee_origin','BTN',2025,7257.0,2024,7433.0,-176.0,date '2026-12-05'),
('refugee_origin','BWA',2025,384.0,2024,249.0,135.0,date '2026-12-05'),
('refugee_origin','CAF',2025,674222.0,2024,693488.0,-19266.0,date '2026-12-05'),
('refugee_origin','CAN',2025,360.0,2024,309.0,51.0,date '2026-12-05'),
('refugee_origin','CHE',2025,6.0,2024,5.0,1.0,date '2026-12-05'),
('refugee_origin','CHL',2025,5358.0,2024,4809.0,549.0,date '2026-12-05'),
('refugee_origin','CHN',2025,153962.0,2024,153564.0,398.0,date '2026-12-05'),
('refugee_origin','CIV',2025,32506.0,2024,29442.0,3064.0,date '2026-12-05'),
('refugee_origin','CMR',2025,140366.0,2024,109879.0,30487.0,date '2026-12-05'),
('refugee_origin','COD',2025,1176489.0,2024,1060086.0,116403.0,date '2026-12-05'),
('refugee_origin','COG',2025,13134.0,2024,14110.0,-976.0,date '2026-12-05'),
('refugee_origin','COK',2025,0.0,null,null,null,date '2026-12-05'),
('refugee_origin','COL',2025,79669.0,2024,77775.0,1894.0,date '2026-12-05'),
('refugee_origin','COM',2025,2338.0,2024,2322.0,16.0,date '2026-12-05'),
('refugee_origin','CPV',2025,15.0,2024,14.0,1.0,date '2026-12-05'),
('refugee_origin','CRI',2025,367.0,2024,316.0,51.0,date '2026-12-05'),
('refugee_origin','CUB',2025,29395.0,2024,23865.0,5530.0,date '2026-12-05'),
('refugee_origin','CUW',2025,8.0,2024,8.0,0.0,date '2026-12-05'),
('refugee_origin','CYM',2025,0.0,2022,5.0,-5.0,date '2026-12-05'),
('refugee_origin','CYP',2025,15.0,2024,10.0,5.0,date '2026-12-05'),
('refugee_origin','CZE',2025,794.0,2024,1057.0,-263.0,date '2026-12-05'),
('refugee_origin','DEU',2025,327.0,2024,348.0,-21.0,date '2026-12-05'),
('refugee_origin','DJI',2025,2223.0,2024,2055.0,168.0,date '2026-12-05'),
('refugee_origin','DMA',2025,97.0,2024,88.0,9.0,date '2026-12-05'),
('refugee_origin','DNK',2025,21.0,2024,16.0,5.0,date '2026-12-05'),
('refugee_origin','DOM',2025,1240.0,2024,1080.0,160.0,date '2026-12-05'),
('refugee_origin','DZA',2025,9174.0,2024,8800.0,374.0,date '2026-12-05'),
('refugee_origin','ECU',2025,5723.0,2024,5015.0,708.0,date '2026-12-05'),
('refugee_origin','EGY',2025,23763.0,2024,23736.0,27.0,date '2026-12-05'),
('refugee_origin','ERI',2025,554891.0,2024,551296.0,3595.0,date '2026-12-05'),
('refugee_origin','ESH',2025,174607.0,2024,174578.0,29.0,date '2026-12-05'),
('refugee_origin','ESP',2025,186.0,2024,174.0,12.0,date '2026-12-05'),
('refugee_origin','EST',2025,86.0,2024,126.0,-40.0,date '2026-12-05'),
('refugee_origin','ETH',2025,164215.0,2024,164423.0,-208.0,date '2026-12-05'),
('refugee_origin','FIN',2025,5.0,2024,5.0,0.0,date '2026-12-05'),
('refugee_origin','FJI',2025,343.0,2024,248.0,95.0,date '2026-12-05'),
('refugee_origin','FRA',2025,166.0,2024,139.0,27.0,date '2026-12-05'),
('refugee_origin','FSM',2025,0.0,2024,0.0,0.0,date '2026-12-05'),
('refugee_origin','GAB',2025,984.0,2024,948.0,36.0,date '2026-12-05'),
('refugee_origin','GBR',2025,517.0,2024,417.0,100.0,date '2026-12-05'),
('refugee_origin','GEO',2025,17302.0,2024,16554.0,748.0,date '2026-12-05'),
('refugee_origin','GHA',2025,16030.0,2024,15078.0,952.0,date '2026-12-05'),
('refugee_origin','GIB',2002,0.0,null,null,null,date '2026-12-05'),
('refugee_origin','GIN',2025,47692.0,2024,42096.0,5596.0,date '2026-12-05'),
('refugee_origin','GLP',2025,17.0,2024,17.0,0.0,date '2026-12-05'),
('refugee_origin','GMB',2025,6728.0,2024,8140.0,-1412.0,date '2026-12-05'),
('refugee_origin','GNB',2025,1800.0,2024,1900.0,-100.0,date '2026-12-05'),
('refugee_origin','GNQ',2025,424.0,2024,426.0,-2.0,date '2026-12-05'),
('refugee_origin','GRC',2025,94.0,2024,97.0,-3.0,date '2026-12-05'),
('refugee_origin','GRD',2025,117.0,2024,100.0,17.0,date '2026-12-05'),
('refugee_origin','GTM',2025,34994.0,2024,36323.0,-1329.0,date '2026-12-05'),
('refugee_origin','GUF',2025,42.0,2024,33.0,9.0,date '2026-12-05'),
('refugee_origin','GUY',2025,342.0,2024,313.0,29.0,date '2026-12-05'),
('refugee_origin','HKG',2025,245.0,2024,240.0,5.0,date '2026-12-05'),
('refugee_origin','HND',2025,94449.0,2024,100969.0,-6520.0,date '2026-12-05'),
('refugee_origin','HRV',2025,17207.0,2024,17891.0,-684.0,date '2026-12-05'),
('refugee_origin','HTI',2025,180702.0,2024,148252.0,32450.0,date '2026-12-05'),
('refugee_origin','HUN',2025,2055.0,2024,1984.0,71.0,date '2026-12-05'),
('refugee_origin','IDN',2025,9215.0,2024,9172.0,43.0,date '2026-12-05'),
('refugee_origin','IND',2025,42610.0,2024,39303.0,3307.0,date '2026-12-05'),
('refugee_origin','IRL',2025,69.0,2024,68.0,1.0,date '2026-12-05'),
('refugee_origin','IRN',2025,157912.0,2024,158171.0,-259.0,date '2026-12-05'),
('refugee_origin','IRQ',2025,270671.0,2024,305504.0,-34833.0,date '2026-12-05'),
('refugee_origin','ISL',2025,0.0,2024,0.0,0.0,date '2026-12-05'),
('refugee_origin','ISR',2025,1265.0,2024,1307.0,-42.0,date '2026-12-05'),
('refugee_origin','ITA',2025,266.0,2024,263.0,3.0,date '2026-12-05'),
('refugee_origin','JAM',2025,2642.0,2024,2552.0,90.0,date '2026-12-05'),
('refugee_origin','JOR',2025,5471.0,2024,4990.0,481.0,date '2026-12-05'),
('refugee_origin','JPN',2025,56.0,2024,55.0,1.0,date '2026-12-05'),
('refugee_origin','KAZ',2025,4144.0,2024,4119.0,25.0,date '2026-12-05'),
('refugee_origin','KEN',2025,13325.0,2024,11696.0,1629.0,date '2026-12-05'),
('refugee_origin','KGZ',2025,3337.0,2024,3400.0,-63.0,date '2026-12-05'),
('refugee_origin','KHM',2025,11332.0,2024,11474.0,-142.0,date '2026-12-05'),
('refugee_origin','KIR',2025,5.0,2024,5.0,0.0,date '2026-12-05'),
('refugee_origin','KNA',2025,36.0,2024,27.0,9.0,date '2026-12-05'),
('refugee_origin','KOR',2025,117.0,2024,142.0,-25.0,date '2026-12-05'),
('refugee_origin','KWT',2025,3369.0,2024,3019.0,350.0,date '2026-12-05'),
('refugee_origin','LAO',2025,6489.0,2024,6556.0,-67.0,date '2026-12-05'),
('refugee_origin','LBN',2025,9568.0,2024,9534.0,34.0,date '2026-12-05'),
('refugee_origin','LBR',2025,5117.0,2024,5086.0,31.0,date '2026-12-05'),
('refugee_origin','LBY',2025,17161.0,2024,17235.0,-74.0,date '2026-12-05'),
('refugee_origin','LCA',2025,199.0,2024,160.0,39.0,date '2026-12-05'),
('refugee_origin','LIE',2022,5.0,2021,5.0,0.0,date '2026-12-05'),
('refugee_origin','LKA',2025,148369.0,2024,147033.0,1336.0,date '2026-12-05'),
('refugee_origin','LSO',2025,27.0,2024,25.0,2.0,date '2026-12-05'),
('refugee_origin','LTU',2025,101.0,2024,111.0,-10.0,date '2026-12-05'),
('refugee_origin','LUX',2025,20.0,2024,5.0,15.0,date '2026-12-05'),
('refugee_origin','LVA',2025,189.0,2024,179.0,10.0,date '2026-12-05'),
('refugee_origin','MAC',2025,15.0,2024,15.0,0.0,date '2026-12-05'),
('refugee_origin','MAR',2025,10400.0,2024,10609.0,-209.0,date '2026-12-05'),
('refugee_origin','MCO',2019,5.0,2018,5.0,0.0,date '2026-12-05'),
('refugee_origin','MDA',2025,5846.0,2024,6236.0,-390.0,date '2026-12-05'),
('refugee_origin','MDG',2025,637.0,2024,604.0,33.0,date '2026-12-05'),
('refugee_origin','MDV',2025,62.0,2024,76.0,-14.0,date '2026-12-05'),
('refugee_origin','MEX',2025,41307.0,2024,39241.0,2066.0,date '2026-12-05'),
('refugee_origin','MHL',2025,0.0,2024,0.0,0.0,date '2026-12-05'),
('refugee_origin','MKD',2025,1886.0,2024,2013.0,-127.0,date '2026-12-05'),
('refugee_origin','MLI',2025,519738.0,2024,354075.0,165663.0,date '2026-12-05'),
('refugee_origin','MLT',2025,11.0,2024,10.0,1.0,date '2026-12-05'),
('refugee_origin','MMR',2025,1524378.0,2024,1322503.0,201875.0,date '2026-12-05'),
('refugee_origin','MNE',2025,696.0,2024,763.0,-67.0,date '2026-12-05'),
('refugee_origin','MNG',2025,2403.0,2024,2501.0,-98.0,date '2026-12-05'),
('refugee_origin','MOZ',2025,119.0,2024,114.0,5.0,date '2026-12-05'),
('refugee_origin','MRT',2025,43906.0,2024,38111.0,5795.0,date '2026-12-05'),
('refugee_origin','MTQ',2025,0.0,2024,0.0,0.0,date '2026-12-05'),
('refugee_origin','MUS',2025,283.0,2024,263.0,20.0,date '2026-12-05'),
('refugee_origin','MWI',2025,551.0,2024,570.0,-19.0,date '2026-12-05'),
('refugee_origin','MYS',2025,2477.0,2024,1209.0,1268.0,date '2026-12-05'),
('refugee_origin','NAM',2025,685.0,2024,646.0,39.0,date '2026-12-05'),
('refugee_origin','NCL',2024,0.0,2005,0.0,0.0,date '2026-12-05'),
('refugee_origin','NER',2025,85591.0,2024,44119.0,41472.0,date '2026-12-05'),
('refugee_origin','NGA',2025,478150.0,2024,467605.0,10545.0,date '2026-12-05'),
('refugee_origin','NIC',2025,35341.0,2024,30020.0,5321.0,date '2026-12-05'),
('refugee_origin','NIU',2025,5.0,2024,5.0,0.0,date '2026-12-05'),
('refugee_origin','NLD',2025,159.0,2024,136.0,23.0,date '2026-12-05'),
('refugee_origin','NOR',2025,20.0,2024,22.0,-2.0,date '2026-12-05'),
('refugee_origin','NPL',2025,8019.0,2024,7840.0,179.0,date '2026-12-05'),
('refugee_origin','NRU',2025,5.0,2024,5.0,0.0,date '2026-12-05'),
('refugee_origin','NZL',2025,58.0,2024,52.0,6.0,date '2026-12-05'),
('refugee_origin','OMN',2025,133.0,2024,118.0,15.0,date '2026-12-05'),
('refugee_origin','PAK',2025,90497.0,2024,86285.0,4212.0,date '2026-12-05'),
('refugee_origin','PAN',2025,375.0,2024,333.0,42.0,date '2026-12-05'),
('refugee_origin','PER',2025,7885.0,2024,6459.0,1426.0,date '2026-12-05'),
('refugee_origin','PHL',2025,807.0,2024,785.0,22.0,date '2026-12-05'),
('refugee_origin','PLW',2023,5.0,2022,5.0,0.0,date '2026-12-05'),
('refugee_origin','PNG',2025,644.0,2024,504.0,140.0,date '2026-12-05'),
('refugee_origin','POL',2025,1368.0,2024,1528.0,-160.0,date '2026-12-05'),
('refugee_origin','PRI',2024,0.0,2023,0.0,0.0,date '2026-12-05'),
('refugee_origin','PRK',2025,263.0,2024,283.0,-20.0,date '2026-12-05'),
('refugee_origin','PRT',2025,109.0,2024,110.0,-1.0,date '2026-12-05'),
('refugee_origin','PRY',2025,162.0,2024,170.0,-8.0,date '2026-12-05'),
('refugee_origin','PSE',2025,48323.0,2024,43712.0,4611.0,date '2026-12-05'),
('refugee_origin','PYF',2025,0.0,null,null,null,date '2026-12-05'),
('refugee_origin','QAT',2025,73.0,2024,65.0,8.0,date '2026-12-05'),
('refugee_origin','ROU',2025,3130.0,2024,2919.0,211.0,date '2026-12-05'),
('refugee_origin','RUS',2025,99360.0,2024,96869.0,2491.0,date '2026-12-05'),
('refugee_origin','RWA',2025,244415.0,2024,249096.0,-4681.0,date '2026-12-05'),
('refugee_origin','SAU',2025,2368.0,2024,2332.0,36.0,date '2026-12-05'),
('refugee_origin','SDN',2025,2820737.0,2024,2094373.0,726364.0,date '2026-12-05'),
('refugee_origin','SEN',2025,13028.0,2024,12947.0,81.0,date '2026-12-05'),
('refugee_origin','SGP',2025,43.0,2024,45.0,-2.0,date '2026-12-05'),
('refugee_origin','SLB',2025,73.0,2024,44.0,29.0,date '2026-12-05'),
('refugee_origin','SLE',2025,8925.0,2024,8042.0,883.0,date '2026-12-05'),
('refugee_origin','SLV',2025,68182.0,2024,71765.0,-3583.0,date '2026-12-05'),
('refugee_origin','SMR',2005,0.0,2002,5.0,-5.0,date '2026-12-05'),
('refugee_origin','SOM',2025,892037.0,2024,894120.0,-2083.0,date '2026-12-05'),
('refugee_origin','SSD',2025,2386499.0,2024,2290622.0,95877.0,date '2026-12-05'),
('refugee_origin','STP',2025,8.0,2024,5.0,3.0,date '2026-12-05'),
('refugee_origin','SUR',2025,56.0,2024,50.0,6.0,date '2026-12-05'),
('refugee_origin','SVK',2025,625.0,2024,664.0,-39.0,date '2026-12-05'),
('refugee_origin','SVN',2025,12.0,2024,17.0,-5.0,date '2026-12-05'),
('refugee_origin','SWE',2025,128.0,2024,98.0,30.0,date '2026-12-05'),
('refugee_origin','SWZ',2025,220.0,2024,150.0,70.0,date '2026-12-05'),
('refugee_origin','SYC',2025,10.0,2024,10.0,0.0,date '2026-12-05'),
('refugee_origin','SYR',2025,4865764.0,2024,5952174.0,-1086410.0,date '2026-12-05'),
('refugee_origin','TCA',2025,14.0,2024,14.0,0.0,date '2026-12-05'),
('refugee_origin','TCD',2025,15281.0,2024,14617.0,664.0,date '2026-12-05'),
('refugee_origin','TGO',2025,12661.0,2024,12685.0,-24.0,date '2026-12-05'),
('refugee_origin','THA',2025,327.0,2024,300.0,27.0,date '2026-12-05'),
('refugee_origin','TJK',2025,4163.0,2024,4045.0,118.0,date '2026-12-05'),
('refugee_origin','TKM',2025,1864.0,2024,2580.0,-716.0,date '2026-12-05'),
('refugee_origin','TLS',2025,15.0,2024,5.0,10.0,date '2026-12-05'),
('refugee_origin','TON',2025,65.0,2024,42.0,23.0,date '2026-12-05'),
('refugee_origin','TTO',2025,576.0,2024,474.0,102.0,date '2026-12-05'),
('refugee_origin','TUN',2025,3711.0,2024,3593.0,118.0,date '2026-12-05'),
('refugee_origin','TUR',2025,149405.0,2024,139640.0,9765.0,date '2026-12-05'),
('refugee_origin','TUV',2025,0.0,2024,0.0,0.0,date '2026-12-05'),
('refugee_origin','TZA',2025,1592.0,2024,1259.0,333.0,date '2026-12-05'),
('refugee_origin','UGA',2025,12792.0,2024,10384.0,2408.0,date '2026-12-05'),
('refugee_origin','UKR',2025,5224131.0,2024,5120036.0,104095.0,date '2026-12-05'),
('refugee_origin','URY',2025,126.0,2024,131.0,-5.0,date '2026-12-05'),
('refugee_origin','USA',2025,3667.0,2024,4004.0,-337.0,date '2026-12-05'),
('refugee_origin','UZB',2025,5164.0,2024,5152.0,12.0,date '2026-12-05'),
('refugee_origin','VAT',2022,0.0,2021,0.0,0.0,date '2026-12-05'),
('refugee_origin','VCT',2025,194.0,2024,186.0,8.0,date '2026-12-05'),
('refugee_origin','VEN',2025,417010.0,2024,370169.0,46841.0,date '2026-12-05'),
('refugee_origin','VGB',2025,0.0,2024,0.0,0.0,date '2026-12-05'),
('refugee_origin','VNM',2025,20636.0,2024,19961.0,675.0,date '2026-12-05'),
('refugee_origin','VUT',2025,13.0,2024,5.0,8.0,date '2026-12-05'),
('refugee_origin','WSM',2025,17.0,2024,8.0,9.0,date '2026-12-05'),
('refugee_origin','YEM',2025,57327.0,2024,51384.0,5943.0,date '2026-12-05'),
('refugee_origin','ZAF',2025,1319.0,2024,1174.0,145.0,date '2026-12-05'),
('refugee_origin','ZMB',2025,346.0,2024,337.0,9.0,date '2026-12-05'),
('refugee_origin','ZWE',2025,6632.0,2024,8002.0,-1370.0,date '2026-12-05')
on conflict (series_code, iso3, observed_on) do update set latest_year = excluded.latest_year, latest_value = excluded.latest_value, prior_year = excluded.prior_year, prior_value = excluded.prior_value, delta = excluded.delta;

update run_reports
set sources_added = sources_added || ' Also added refugees by country of origin and assigned that stock, battle deaths, homicide, or disaster deaths as supporting context on the topics they belong to. Incident counts were not imported.'
where observed_on = date '2026-12-05';
