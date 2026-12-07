-- Rollback for 0029_topic_identity.sql. Not applied automatically.
-- Restores merged findings from archive.interest_findings, then removes only
-- the objects that migration added. It does not drop reports, findings, or series.
-- Run by hand against the same database, inside a transaction, only to undo 0029.

begin;

insert into interest_findings (
  id, observed_on, topic, category, summary, search_query, priority, source_url,
  report_slug, pipeline_status, created_at, channel
)
select id, observed_on, topic, category, summary, search_query, priority, source_url,
       report_slug, pipeline_status, created_at, channel
from archive.interest_findings as archived
where archived.archive_reason = 'merged into canonical topic for the same day'
  and not exists (select 1 from interest_findings live where live.id = archived.id);

delete from archive.interest_findings
where archive_reason = 'merged into canonical topic for the same day';

drop index if exists interest_findings_day_slug_key;
do $$
begin
  if to_regclass('public.topic_interest') is not null then
    alter table public.topic_interest set schema archive;
  end if;
end $$;
drop index if exists reports_normalized_key_key;
drop trigger if exists reports_fill_normalized_key on reports;
drop function if exists reports_fill_normalized_key();
alter table reports drop column if exists normalized_key;

delete from migration_audits where migration_name = '0029_topic_identity';

commit;
