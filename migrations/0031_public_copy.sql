-- Public descriptions and the daily cycle report.
-- Existing rows stay. Rollback: migrations/rollback/0031_public_copy.sql

select migration_audit_count('0031_public_copy', 'before');

create table if not exists day_briefs (
  observed_on date primary key,
  summary text not null,
  origin text not null default 'pipeline',
  updated_at timestamptz not null default now()
);

create table if not exists topic_briefs (
  observed_on date not null,
  report_slug text not null references reports (slug),
  summary text not null,
  origin text not null default 'pipeline',
  updated_at timestamptz not null default now(),
  primary key (observed_on, report_slug)
);

create table if not exists day_flags (
  observed_on date primary key,
  interest text not null default 'pending_x',
  updated_at timestamptz not null default now(),
  constraint day_flags_interest check (interest in ('ready', 'pending_x'))
);

alter table run_reports add column if not exists ui_adjustments text;
alter table run_reports add column if not exists cycle_report jsonb;

select migration_audit_count('0031_public_copy', 'after');
