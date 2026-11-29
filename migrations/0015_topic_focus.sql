-- Link context that is already in the warehouse. Do not import a day's count.

update reports
set series_codes = array['conflict_deaths'],
    focus_iso = 'MMR',
    focus_year = 2025,
    updated_at = now()
where slug = 'myanmar-airstrikes';

update reports set focus_iso = 'USA', updated_at = now() where slug = 'southern-california-earthquake';
update reports set focus_iso = 'ISR', updated_at = now() where slug = 'israel-coalition-talks';

update topic_context
set focus_iso = 'MMR',
    focus_year = 2025,
    note = 'The map and chart use the annual battle-death series for Myanmar. The Saturday strike counts were not written into that series.'
where observed_on = date '2026-11-29' and report_slug = 'myanmar-airstrikes';

update topic_context
set focus_iso = 'USA'
where observed_on = date '2026-11-29' and report_slug = 'southern-california-earthquake';

update topic_context
set focus_iso = 'ISR'
where observed_on = date '2026-11-29' and report_slug = 'israel-coalition-talks';
