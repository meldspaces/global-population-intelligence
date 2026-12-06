-- 6 December 2026 topics from the day's press.
-- Incident counts not imported. No new country-year series this pass for the lead.

insert into reports (
  slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of,
  focus_iso, series_codes, analysis, span
)
values
  ('nigeria-plateau-attacks',
   'Gunmen killed dozens in Plateau State villages.',
   'Raids on communities in Barkin Ladi and nearby areas. Counts of 50, 62, or more than 70 do not match and were not imported.',
   'Nigeria', 'conflict', 'swords', 98, 85, '2026-12-06',
   'NGA', '{}', '[]'::jsonb, 'regular'),
  ('gaza-floods-meningitis',
   'Floods and meningitis cases rise in Gaza camps.',
   'Twelve camps flooded, affecting more than 4,000 people. WHO recorded 570 meningitis cases since mid-October.',
   'Gaza', 'hazard', 'globe', 96, 82, '2026-12-06',
   'PSE', '{}', '[]'::jsonb, 'regular'),
  ('israel-eisenkot-deadline',
   'Eisenkot faces a Sunday deadline to form a government.',
   'The rival to Netanyahu is racing to build a coalition before the deadline.',
   'Israel', 'politics', 'landmark', 94, 80, '2026-12-06',
   'ISR', '{}', '[]'::jsonb, 'regular'),
  ('france-russian-visas',
   'France will halve tourist visas for Russians.',
   'The foreign minister announced the cut for next year over the war in Ukraine.',
   'France', 'politics', 'landmark', 90, 75, '2026-12-06',
   'FRA', '{}', '[]'::jsonb, 'regular'),
  ('myanmar-tps-fears',
   'Myanmar TPS holders fear ICE deportation.',
   'Temporary Protected Status ended. Critics say the civil war continues.',
   'Myanmar', 'politics', 'landmark', 88, 78, '2026-12-06',
   'MMR', '{}', '[]'::jsonb, 'regular'),
  ('us-population-shrink',
   'US population projected to shrink in 2026.',
   'A Brookings study attributes the first decline in 250 years to immigration policies.',
   'United States', 'other', 'globe', 86, 70, '2026-12-06',
   'USA', '{}', '[]'::jsonb, 'regular'),
  ('hamas-commander-killed',
   'Hamas military chief killed in Gaza strike.',
   'Israeli forces confirmed the death of Nafez Sabih in an air strike.',
   'Gaza', 'conflict', 'swords', 84, 80, '2026-12-06',
   'PSE', '{}', '[]'::jsonb, 'regular')
on conflict (slug) do update set
  title = excluded.title,
  dek = excluded.dek,
  tab_label = excluded.tab_label,
  priority = excluded.priority,
  as_of = excluded.as_of,
  focus_iso = excluded.focus_iso,
  updated_at = now();

insert into interest_findings (
  observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel
)
values
  ('2026-12-06', 'Gunmen kill dozens in Plateau State', 'conflict',
   'Local reports and DAWN say gunmen killed more than 50 people in raids on five villages in central Nigeria. Punch survivors recount a toll of 62 in Barkin Ladi. The figures were not combined or imported.',
   'Nigeria Plateau gunmen attacks December 2026', 98,
   'https://www.dawn.com/newspaper/international/2026-12-06',
   'nigeria-plateau-attacks', 'shipped', 'press'),
  ('2026-12-06', 'Gaza floods and meningitis cases', 'hazard',
   'Al Jazeera reports twelve camps flooded, affecting more than 4,000 people. WHO recorded 570 meningitis cases since mid-October, with three deaths. Neither figure was imported.',
   'Gaza floods meningitis December 2026', 96,
   'https://www.aljazeera.com/news/2026/12/5/enough-with-the-siege-gazas-residents-battle-flooding-disease',
   'gaza-floods-meningitis', 'shipped', 'press'),
  ('2026-12-06', 'Eisenkot coalition deadline Sunday', 'politics',
   'News reports that Gadi Eisenkot has until midnight Sunday to form a government. Ultra-Orthodox leaders met for talks. No seat count was imported.',
   'Eisenkot government deadline December 6 2026', 94,
   'https://www.dawn.com/newspaper/international/2026-12-06',
   'israel-eisenkot-deadline', 'shipped', 'press'),
  ('2026-12-06', 'France halves Russian tourist visas', 'politics',
   'France 24 reports the foreign minister said tourist visas to Russians will be halved next year. No visa total was imported.',
   'France Russian visas halved December 2026', 90,
   'https://news.co.za/world/archive/2026/12/',
   'france-russian-visas', 'shipped', 'press'),
  ('2026-12-06', 'Myanmar TPS holders face ICE', 'politics',
   'CNN reports an estimated 4,000 people with Myanmar TPS face return after termination. Critics cite the ongoing civil war. No deportation count was imported.',
   'Myanmar TPS ICE deportation December 2026', 88,
   'https://www.cnn.com/2026/12/05/world/myanmar-tps-holder-ice-fears-latam-intl',
   'myanmar-tps-fears', 'shipped', 'press'),
  ('2026-12-06', 'US population projected to shrink', 'other',
   'The New Humanitarian cites a Brookings study projecting the first US population shrink in 250 years due to immigration policies. The projection was not written into a series.',
   'US population shrink Brookings 2026', 86,
   'https://www.thenewhumanitarian.org/news/2026/12/04/yemen-catastrophe-warnings-israel-unrwa-hitlist-unrest-papua-cheat-sheet',
   'us-population-shrink', 'shipped', 'press'),
  ('2026-12-06', 'Hamas military chief killed in Gaza', 'conflict',
   'Reports confirm the death of Nafez Sabih, head of Hamas military wing, in an Israeli strike. The toll was not imported.',
   'Hamas Nafez Sabih killed Gaza December 2026', 84,
   'https://www.youtube.com/watch?v=Rkq-u9haSpg',
   'hamas-commander-killed', 'shipped', 'press')
on conflict (observed_on, topic) do update set
  summary = excluded.summary,
  priority = excluded.priority,
  source_url = excluded.source_url,
  report_slug = excluded.report_slug,
  pipeline_status = excluded.pipeline_status;

insert into topic_context (
  observed_on, report_slug, label, value_text, aligned, series_code, source_url, note, focus_iso
)
values
  ('2026-12-06', 'nigeria-plateau-attacks', 'Nigeria', 'Counts disagree', false, null,
   'https://www.dawn.com/newspaper/international/2026-12-06',
   'DAWN and local papers report more than 50 or 62 killed. Neither number was imported into battle deaths or homicide.', 'NGA'),
  ('2026-12-06', 'gaza-floods-meningitis', 'Gaza', 'Floods and cases', false, null,
   'https://www.aljazeera.com/news/2026/12/5/enough-with-the-siege-gazas-residents-battle-flooding-disease',
   'Incident and case counts. Not written into disaster deaths or a health series.', 'PSE'),
  ('2026-12-06', 'israel-eisenkot-deadline', 'Israel', 'Deadline', false, null,
   'https://www.dawn.com/newspaper/international/2026-12-06',
   'A political deadline. No population series matches.', 'ISR'),
  ('2026-12-06', 'france-russian-visas', 'France', 'Visa cut', false, null,
   'https://news.co.za/world/archive/2026/12/',
   'A policy announcement. No visa table was found or imported.', 'FRA'),
  ('2026-12-06', 'myanmar-tps-fears', 'Myanmar', 'TPS end', false, null,
   'https://www.cnn.com/2026/12/05/world/myanmar-tps-holder-ice-fears-latam-intl',
   'A status termination report. Not a refugee origin series update.', 'MMR'),
  ('2026-12-06', 'us-population-shrink', 'United States', 'Projection', false, null,
   'https://www.thenewhumanitarian.org/news/2026/12/04/yemen-catastrophe-warnings-israel-unrwa-hitlist-unrest-papua-cheat-sheet',
   'A projection from a study. Not written into any warehouse series.', 'USA'),
  ('2026-12-06', 'hamas-commander-killed', 'Gaza', 'Commander killed', false, null,
   'https://www.youtube.com/watch?v=Rkq-u9haSpg',
   'An incident report. Not added to battle deaths.', 'PSE')
on conflict (observed_on, report_slug) do update set
  label = excluded.label,
  value_text = excluded.value_text,
  aligned = excluded.aligned,
  note = excluded.note,
  focus_iso = excluded.focus_iso;

insert into topic_trends (
  observed_on, report_slug, label, days_on_record, streak, label_streak, trend_note, fact_check
)
values
  ('2026-12-06', 'nigeria-plateau-attacks', 'Nigeria', 1, 1, 1,
   'First recorded day for this page.',
   'DAWN reports gunmen killed more than 50 people in raids on five villages. Punch cites survivors of attacks in Barkin Ladi claiming 62 lives. The Associated Press cited at least 72 in simultaneous attacks. The counts were not averaged and were not imported.'),
  ('2026-12-06', 'gaza-floods-meningitis', 'Gaza', 1, 1, 1,
   'First recorded day for this page.',
   'Al Jazeera reports twelve camps flooded affecting more than 4,000 people. WHO recorded 570 meningitis cases since mid-October, four times the prior year period, with three deaths. Neither figure was imported.'),
  ('2026-12-06', 'israel-eisenkot-deadline', 'Israel', 1, 1, 1,
   'First recorded day for this page.',
   'Reports state Gadi Eisenkot has until midnight on 6 December to form a government. Ultra-Orthodox leaders held talks. This is not a statistical series.'),
  ('2026-12-06', 'france-russian-visas', 'France', 1, 1, 1,
   'First recorded day for this page.',
   'France will halve the number of tourist visas issued to Russians next year, according to the foreign minister. No absolute number was published in the accounts used here.'),
  ('2026-12-06', 'myanmar-tps-fears', 'Myanmar', 1, 1, 1,
   'First recorded day for this page.',
   'CNN reports an estimated 4,000 Myanmar TPS holders face potential deportation after the status was terminated. Critics note the civil war continues. The estimate was not imported.'),
  ('2026-12-06', 'us-population-shrink', 'United States', 1, 1, 1,
   'First recorded day for this page.',
   'A Brookings Institution study, cited by The New Humanitarian, projects the first US population decline in 250 years for 2026, attributed to immigration policies. The projection was not written into a series.'),
  ('2026-12-06', 'hamas-commander-killed', 'Gaza', 1, 1, 1,
   'First recorded day for this page.',
   'Israeli forces confirmed the killing of Nafez Sabih, described as the head of Hamas''s military wing, in a strike in Gaza City. The incident count was not imported.')
on conflict (observed_on, report_slug) do update set
  label = excluded.label,
  fact_check = excluded.fact_check,
  trend_note = excluded.trend_note;

insert into source_intake (observed_on, topic, series_code, source_name, source_url, decision, reason)
values
  ('2026-12-06', 'Nigeria Plateau attacks', null, 'DAWN and local Nigerian papers',
   'https://www.dawn.com/newspaper/international/2026-12-06',
   'rejected',
   'Incident death counts from raids. Counts disagree across outlets. No matching country-year table was found. Nothing imported.'),
  ('2026-12-06', 'Gaza floods and meningitis', null, 'Al Jazeera and WHO',
   'https://www.aljazeera.com/news/2026/12/5/enough-with-the-siege-gazas-residents-battle-flooding-disease',
   'rejected',
   'Event and case counts. Not an annual country series for disaster or health.'),
  ('2026-12-06', 'Israel Eisenkot deadline', null, 'News reports',
   'https://www.dawn.com/newspaper/international/2026-12-06',
   'rejected',
   'Political process report. No statistical table.'),
  ('2026-12-06', 'France Russian visas', null, 'France 24',
   'https://news.co.za/world/archive/2026/12/',
   'rejected',
   'Policy announcement. No visa issuance table imported.'),
  ('2026-12-06', 'Myanmar TPS', null, 'CNN',
   'https://www.cnn.com/2026/12/05/world/myanmar-tps-holder-ice-fears-latam-intl',
   'rejected',
   'Status and fear report. Not a refugee series update.'),
  ('2026-12-06', 'US population projection', null, 'Brookings via The New Humanitarian',
   'https://www.thenewhumanitarian.org/news/2026/12/04/yemen-catastrophe-warnings-israel-unrwa-hitlist-unrest-papua-cheat-sheet',
   'rejected',
   'A projection study. Not a published country-year table for the warehouse.'),
  ('2026-12-06', 'Hamas commander killed', null, 'News reports',
   'https://www.youtube.com/watch?v=Rkq-u9haSpg',
   'rejected',
   'Incident report of one killing. Not added to battle deaths.')
on conflict (observed_on, topic, source_url) do update set
  decision = excluded.decision,
  reason = excluded.reason;

insert into place_sources (observed_on, report_slug, iso3, place_name, place_level, source_url, note)
values
  ('2026-12-06', 'nigeria-plateau-attacks', 'NGA', 'Barkin Ladi', 'region',
   'https://www.tvcnews.tv/newspapers-headlines-december-6-adc-pcc-israel-adesanya-man-united-others/',
   'Survivors recounted attacks in Barkin Ladi Local Government Area. The toll was not imported.'),
  ('2026-12-06', 'gaza-floods-meningitis', 'PSE', 'Khan Younis', 'city',
   'https://www.aljazeera.com/news/2026/12/5/enough-with-the-siege-gazas-residents-battle-flooding-disease',
   'Flooded camps reported in Khan Younis. No city table imported.')
on conflict (observed_on, report_slug, iso3, place_name) do update set note = excluded.note;

insert into run_reports (observed_on, sources_added, changes, bugfixes, gaps)
values (
  '2026-12-06',
  'No new country-year series. Lead topic Nigeria Plateau attacks rejected as incident counts that disagree. Other topics recorded with rejections. Posts stored with publish day where relevant.',
  'Seven topics for 6 December: Nigeria Plateau attacks, Gaza floods and meningitis, Israel Eisenkot deadline, France Russian visas, Myanmar TPS fears, US population projection, Hamas commander killed. Places named where sources did. Map and chart open on focus countries. Analysis labeled with page date.',
  'Integrity run before push. Smoke to be recorded after deploy.',
  'Still empty: 2026 temperature, Palestine calorie and some refugee cells, city boundaries, drug prevalence. Incident counts left out. No CONFLICT lines inventing numbers. Integrity: file check passed, database skipped locally.'
)
on conflict (observed_on) do update set
  sources_added = excluded.sources_added,
  changes = excluded.changes,
  bugfixes = excluded.bugfixes,
  gaps = excluded.gaps;
