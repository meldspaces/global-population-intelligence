-- Rename vague public titles. Slugs stay. Rows stay.
-- Continuing stories also record a redirect. The old report is not deleted.

update reports set title = 'Cervantes Prize', tab_label = 'Cervantes Prize', updated_at = now() where slug = 'spanish-deaths';
update interest_findings set topic = 'Cervantes Prize' where report_slug = 'spanish-deaths';
update topic_trends set label = 'Cervantes Prize' where report_slug = 'spanish-deaths';

update reports set title = 'Flight bomb hoaxes', tab_label = 'Flight bomb hoaxes', updated_at = now() where slug = 'bomb-deaths';
update interest_findings set topic = 'Flight bomb hoaxes' where report_slug = 'bomb-deaths';
update topic_trends set label = 'Flight bomb hoaxes' where report_slug = 'bomb-deaths';

update reports set title = 'Zamfara police ambush', tab_label = 'Zamfara police ambush', updated_at = now() where slug = 'unidentified-deaths';
update interest_findings set topic = 'Zamfara police ambush' where report_slug = 'unidentified-deaths';
update topic_trends set label = 'Zamfara police ambush' where report_slug = 'unidentified-deaths';

update reports set title = 'Ujjain hotel deaths', tab_label = 'Ujjain hotel deaths', updated_at = now() where slug = 'ujjain-deaths';
update interest_findings set topic = 'Ujjain hotel deaths' where report_slug = 'ujjain-deaths';
update topic_trends set label = 'Ujjain hotel deaths' where report_slug = 'ujjain-deaths';

update reports set title = 'Planadas truck bomb', tab_label = 'Planadas truck bomb', updated_at = now() where slug = 'planadas-deaths';
update interest_findings set topic = 'Planadas truck bomb' where report_slug = 'planadas-deaths';
update topic_trends set label = 'Planadas truck bomb' where report_slug = 'planadas-deaths';

update reports set title = 'Haiti gang offensive', tab_label = 'Haiti gang offensive', updated_at = now() where slug = 'salvadoran-deaths';
update interest_findings set topic = 'Haiti gang offensive' where report_slug = 'salvadoran-deaths';
update topic_trends set label = 'Haiti gang offensive' where report_slug = 'salvadoran-deaths';

update reports set title = 'Villa El Salvador blast', tab_label = 'Villa El Salvador blast', updated_at = now() where slug = 'villa-el-salvador-deaths';
update interest_findings set topic = 'Villa El Salvador blast' where report_slug = 'villa-el-salvador-deaths';
update topic_trends set label = 'Villa El Salvador blast' where report_slug = 'villa-el-salvador-deaths';

update reports set title = 'Bacoor police shootout', tab_label = 'Bacoor police shootout', updated_at = now() where slug = 'bacoor-deaths';
update interest_findings set topic = 'Bacoor police shootout' where report_slug = 'bacoor-deaths';
update topic_trends set label = 'Bacoor police shootout' where report_slug = 'bacoor-deaths';

update reports set title = 'Everest helicopter crash', tab_label = 'Everest helicopter crash', updated_at = now() where slug = 'air-dynasty-deaths';
update interest_findings set topic = 'Everest helicopter crash' where report_slug = 'air-dynasty-deaths';
update topic_trends set label = 'Everest helicopter crash' where report_slug = 'air-dynasty-deaths';

update reports set title = 'Musandam vessel attack', tab_label = 'Musandam vessel attack', updated_at = now() where slug = 'musandam-governorate-deaths';
update interest_findings set topic = 'Musandam vessel attack' where report_slug = 'musandam-governorate-deaths';
update topic_trends set label = 'Musandam vessel attack' where report_slug = 'musandam-governorate-deaths';

update reports set title = 'Hormuz Strait strikes', tab_label = 'Hormuz Strait strikes', updated_at = now() where slug = 'united-states-airstrike';
update interest_findings set topic = 'Hormuz Strait strikes' where report_slug = 'united-states-airstrike';
update topic_trends set label = 'Hormuz Strait strikes' where report_slug = 'united-states-airstrike';

insert into topic_redirects (old_slug, new_slug) values
  ('palestine-battle-deaths', 'gaza-conflict'),
  ('yemen-battle-deaths', 'yemen-conflict'),
  ('sudan-battle-deaths', 'sudan-conflict'),
  ('myanmar-airstrikes', 'myanmar-conflict')
on conflict (old_slug) do update set new_slug = excluded.new_slug;
