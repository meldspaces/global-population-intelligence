-- Restore the previous public titles. Does not delete findings or reports.

update reports set title = 'Spanish Deaths', tab_label = 'Spanish Deaths', updated_at = now() where slug = 'spanish-deaths';
update interest_findings set topic = 'Spanish Deaths' where report_slug = 'spanish-deaths';
update topic_trends set label = 'Spanish Deaths' where report_slug = 'spanish-deaths';

update reports set title = 'Bomb Deaths report', tab_label = 'Bomb Deaths report', updated_at = now() where slug = 'bomb-deaths';
update interest_findings set topic = 'Bomb Deaths report' where report_slug = 'bomb-deaths';
update topic_trends set label = 'Bomb Deaths report' where report_slug = 'bomb-deaths';

update reports set title = 'Unidentified Deaths', tab_label = 'Unidentified Deaths', updated_at = now() where slug = 'unidentified-deaths';
update interest_findings set topic = 'Unidentified Deaths' where report_slug = 'unidentified-deaths';
update topic_trends set label = 'Unidentified Deaths' where report_slug = 'unidentified-deaths';

update reports set title = 'Ujjain Deaths', tab_label = 'Ujjain Deaths', updated_at = now() where slug = 'ujjain-deaths';
update interest_findings set topic = 'Ujjain Deaths' where report_slug = 'ujjain-deaths';
update topic_trends set label = 'Ujjain Deaths' where report_slug = 'ujjain-deaths';

update reports set title = 'Planadas Deaths', tab_label = 'Planadas Deaths', updated_at = now() where slug = 'planadas-deaths';
update interest_findings set topic = 'Planadas Deaths' where report_slug = 'planadas-deaths';
update topic_trends set label = 'Planadas Deaths' where report_slug = 'planadas-deaths';

update reports set title = 'Salvadoran Deaths', tab_label = 'Salvadoran Deaths', updated_at = now() where slug = 'salvadoran-deaths';
update interest_findings set topic = 'Salvadoran Deaths' where report_slug = 'salvadoran-deaths';
update topic_trends set label = 'Salvadoran Deaths' where report_slug = 'salvadoran-deaths';

update reports set title = 'Villa El Salvador Deaths', tab_label = 'Villa El Salvador Deaths', updated_at = now() where slug = 'villa-el-salvador-deaths';
update interest_findings set topic = 'Villa El Salvador Deaths' where report_slug = 'villa-el-salvador-deaths';
update topic_trends set label = 'Villa El Salvador Deaths' where report_slug = 'villa-el-salvador-deaths';

update reports set title = 'Bacoor Deaths', tab_label = 'Bacoor Deaths', updated_at = now() where slug = 'bacoor-deaths';
update interest_findings set topic = 'Bacoor Deaths' where report_slug = 'bacoor-deaths';
update topic_trends set label = 'Bacoor Deaths' where report_slug = 'bacoor-deaths';

update reports set title = 'Air Dynasty Deaths', tab_label = 'Air Dynasty Deaths', updated_at = now() where slug = 'air-dynasty-deaths';
update interest_findings set topic = 'Air Dynasty Deaths' where report_slug = 'air-dynasty-deaths';
update topic_trends set label = 'Air Dynasty Deaths' where report_slug = 'air-dynasty-deaths';

update reports set title = 'Musandam Governorate Deaths', tab_label = 'Musandam Governorate Deaths', updated_at = now() where slug = 'musandam-governorate-deaths';
update interest_findings set topic = 'Musandam Governorate Deaths' where report_slug = 'musandam-governorate-deaths';
update topic_trends set label = 'Musandam Governorate Deaths' where report_slug = 'musandam-governorate-deaths';

update reports set title = 'United States Airstrike', tab_label = 'United States Airstrike', updated_at = now() where slug = 'united-states-airstrike';
update interest_findings set topic = 'United States Airstrike' where report_slug = 'united-states-airstrike';
update topic_trends set label = 'United States Airstrike' where report_slug = 'united-states-airstrike';

delete from topic_redirects where old_slug in (
  'palestine-battle-deaths',
  'yemen-battle-deaths',
  'sudan-battle-deaths',
  'myanmar-airstrikes'
);
