-- Reverses only the label and redirect corrections in 0038.

insert into topic_redirects (old_slug, new_slug)
values ('israel-eisenkot-deadline', 'palestine-battle-deaths')
on conflict (old_slug) do update set new_slug = excluded.new_slug;

update reports
set span = 'redirect', priority = 1
where slug = 'israel-eisenkot-deadline';

update interest_findings
set report_slug = 'gaza-conflict',
    topic_slug = 'gaza-conflict',
    topic = 'Gaza conflict',
    priority = 8
where observed_on = date '2026-12-11'
  and report_slug = 'israel-eisenkot-deadline'
  and summary ilike '%Eisenkot%';

update reports
set title = 'Fertility treatment limits',
    tab_label = 'Fertility treatment limits'
where slug = 'aging-world-dependency'
  and title = 'Aging world dependency';

update interest_findings
set topic = 'Fertility treatment limits'
where report_slug = 'aging-world-dependency'
  and topic = 'Aging world dependency';
