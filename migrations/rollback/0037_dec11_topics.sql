-- Removes only the 11 December 2026 rows added by 0037_dec11_topics.sql.
-- Continuing topics and their earlier days stay.

delete from report_links
where url in (
  'https://www.npr.org/2026/12/08/nx-s1-6068029/trump-administration-celebrates-us-population-decline',
  'https://www.globalissues.org/news/2026/12/11/44828',
  'https://www.aljazeera.com/news/2026/12/10/who-calls-for-six-month-truce-to-contain-dr-congo-ebola-outbreak',
  'https://www.afp.com/en/eisenkot-ousts-netanyahu-pm-promising-new-chapter-israel',
  'https://nationsgeo.com/population/',
  'https://www.manilatimes.net/2026/12/10/world/un-news/world-news-in-brief-2-billion-appeal-for-myanmar-blue-nile-displacement-doubles-in-sudan-pregnant-women-at-risk-in-yemen/2487355',
  'https://www.prb.org/resource/key-findings-for-reporters-2026-world-population-data-sheet/'
)
and report_id in (
  select id from reports where slug in (
    'us-population-shrink-update',
    'ukraine-war',
    'congo-ebola-ceasefire',
    'israel-eisenkot-deadline',
    'world-population-estimate-dec11',
    'myanmar-conflict',
    'aging-world-dependency'
  )
);

delete from topic_context
where observed_on = date '2026-12-11'
  and report_slug in (
    'us-population-shrink-update',
    'aging-world-dependency',
    'ukraine-war',
    'congo-ebola-ceasefire',
    'israel-eisenkot-deadline',
    'world-population-estimate-dec11',
    'myanmar-conflict'
  );

delete from interest_findings
where observed_on = date '2026-12-11'
  and report_slug in (
    'us-population-shrink-update',
    'aging-world-dependency',
    'ukraine-war',
    'congo-ebola-ceasefire',
    'israel-eisenkot-deadline',
    'world-population-estimate-dec11',
    'myanmar-conflict'
  );

delete from source_intake
where observed_on = date '2026-12-11'
  and topic in ('US population decline', 'World population', 'International migrant stock');

delete from topic_redirects
where old_slug in (
  'ukraine-children-displacement',
  'ukraine-diaspora-growth',
  'myanmar-humanitarian-appeal',
  'sudan-blue-nile-displacement',
  'israel-eisenkot-government',
  'israel-new-government',
  'us-population-decline',
  'global-population-growth'
);

delete from run_reports where observed_on = date '2026-12-11';

delete from dim_topic
where slug in ('congo-ebola-ceasefire', 'world-population-estimate-dec11')
  and not exists (
    select 1 from interest_findings finding where finding.report_slug = dim_topic.slug
  );

delete from reports
where slug in ('congo-ebola-ceasefire', 'world-population-estimate-dec11')
  and not exists (
    select 1 from interest_findings finding where finding.report_slug = reports.slug
  );
