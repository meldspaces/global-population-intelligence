-- The topic cleanup had pointed the Eisenkot government story at Gaza.
-- Put that 11 December finding back on israel-eisenkot-deadline.
-- Restore the aging topic's public name. Rollback: migrations/rollback/0038_restore_israel_topic.sql

update reports
set span = 'regular',
    priority = 92,
    title = 'Eisenkot government',
    tab_label = 'Eisenkot government',
    updated_at = now()
where slug = 'israel-eisenkot-deadline';

delete from topic_redirects
where old_slug = 'israel-eisenkot-deadline'
  and new_slug in ('palestine-battle-deaths', 'gaza-conflict');

update interest_findings
set report_slug = 'israel-eisenkot-deadline',
    topic_slug = 'israel-eisenkot-deadline',
    topic = 'Eisenkot government',
    priority = 92
where observed_on = date '2026-12-11'
  and summary ilike '%Eisenkot%'
  and report_slug in ('gaza-conflict', 'palestine-battle-deaths', 'israel-eisenkot-deadline');

update report_links
set report_id = (select id from reports where slug = 'israel-eisenkot-deadline')
where url = 'https://www.afp.com/en/eisenkot-ousts-netanyahu-pm-promising-new-chapter-israel'
  and exists (select 1 from reports where slug = 'israel-eisenkot-deadline');

update reports
set title = 'Aging world dependency',
    tab_label = 'Aging world dependency',
    updated_at = now()
where slug = 'aging-world-dependency'
  and title = 'Fertility treatment limits';

update interest_findings
set topic = 'Aging world dependency'
where report_slug = 'aging-world-dependency'
  and topic = 'Fertility treatment limits';
