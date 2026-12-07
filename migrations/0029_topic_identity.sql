-- Additive topic identity. Existing slugs and ids stay.
-- A repeated finding for the same topic and day is copied into archive.interest_findings,
-- its text is merged onto the canonical row, and only then removed from the live table.
-- Rollback: migrations/rollback/0029_topic_identity.sql
-- Counts for this migration are stored in migration_audits (before and after).

create schema if not exists archive;

create table if not exists migration_audits (
  id bigserial primary key,
  migration_name text not null,
  phase text not null,
  table_name text not null,
  row_count bigint not null,
  recorded_at timestamptz not null default now()
);

create or replace function migration_audit_count(p_migration text, p_phase text)
returns void
language plpgsql
as $$
declare
  rel text;
  n bigint;
begin
  foreach rel in array array[
    'reports',
    'interest_findings',
    'report_links',
    'report_people',
    'topic_context',
    'topic_trends',
    'country_trends',
    'series_index',
    'story_snapshots',
    'series_gaps',
    'source_intake',
    'place_sources',
    'page_days',
    'run_reports',
    'topic_interest',
    'archive.interest_findings'
  ]
  loop
    begin
      execute format('select count(*) from %s', rel) into n;
      insert into migration_audits (migration_name, phase, table_name, row_count)
      values (p_migration, p_phase, rel, n);
    exception
      when undefined_table then
        null;
    end;
  end loop;
end
$$;

select migration_audit_count('0029_topic_identity', 'before');

alter table reports add column if not exists normalized_key text;
update reports set normalized_key = slug where normalized_key is null;

create or replace function reports_fill_normalized_key()
returns trigger
language plpgsql
as $$
begin
  if new.normalized_key is null or btrim(new.normalized_key) = '' then
    new.normalized_key := new.slug;
  end if;
  return new;
end
$$;

drop trigger if exists reports_fill_normalized_key on reports;
create trigger reports_fill_normalized_key
  before insert or update on reports
  for each row execute function reports_fill_normalized_key();

alter table reports alter column normalized_key set not null;
create unique index if not exists reports_normalized_key_key on reports (normalized_key);

create table if not exists archive.interest_findings (like interest_findings including defaults);
alter table archive.interest_findings add column if not exists archived_at timestamptz not null default now();
alter table archive.interest_findings add column if not exists archive_reason text not null default 'merged into canonical topic for the same day';

insert into archive.interest_findings
select finding.*, now(), 'merged into canonical topic for the same day'
from interest_findings as finding
join (
  select id
  from (
    select id,
           row_number() over (
             partition by observed_on, report_slug
             order by priority desc, id asc
           ) as rn
    from interest_findings
    where report_slug is not null
  ) ranked
  where rn > 1
) as duplicate on duplicate.id = finding.id
where not exists (
  select 1 from archive.interest_findings already where already.id = finding.id
);

update interest_findings as canonical
set
  source_url = coalesce(canonical.source_url, archived.source_url),
  summary = case
    when canonical.summary like '%' || archived.summary || '%' then canonical.summary
    else canonical.summary || E'\n\nMerged note from finding ' || archived.id::text || ': ' || archived.summary
  end
from archive.interest_findings as archived
where canonical.report_slug is not null
  and canonical.report_slug = archived.report_slug
  and canonical.observed_on = archived.observed_on
  and canonical.id <> archived.id
  and archived.archive_reason = 'merged into canonical topic for the same day';

delete from interest_findings as live
where live.id in (
  select archived.id
  from archive.interest_findings as archived
  where archived.archive_reason = 'merged into canonical topic for the same day'
);

create unique index if not exists interest_findings_day_slug_key
  on interest_findings (observed_on, report_slug);

create table if not exists topic_interest (
  observed_on date not null,
  report_slug text not null references reports (slug),
  score numeric not null,
  posts integer,
  engagements integer,
  terms text[] not null default '{}',
  sample_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  primary key (observed_on, report_slug)
);

comment on table topic_interest is 'Daily public-interest signals for an existing topic. Not a country-year figure.';

select migration_audit_count('0029_topic_identity', 'after');

do $$
declare rec record;
begin
  for rec in
    select phase, table_name, row_count
    from migration_audits
    where migration_name = '0029_topic_identity'
    order by id
  loop
    raise notice '0029 % % %', rec.phase, rec.table_name, rec.row_count;
  end loop;
end $$;

drop function migration_audit_count(text, text);
