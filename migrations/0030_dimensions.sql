-- Additive dimensions for rank, bias, sentiment, citations, people, and subdivisions.
-- Existing rows stay. Rollback: migrations/rollback/0030_dimensions.sql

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
    'reports','interest_findings','report_links','report_people','topic_interest',
    'topic_bias_mix','topic_sentiment','subdivisions'
  ]
  loop
    begin
      execute format('select count(*) from %s', rel) into n;
      insert into migration_audits (migration_name, phase, table_name, row_count)
      values (p_migration, p_phase, rel, n);
    exception when undefined_table then
      null;
    end;
  end loop;
end
$$;

select migration_audit_count('0030_dimensions', 'before');

alter table report_links add column if not exists og_image text;
alter table report_links add column if not exists favicon_url text;
alter table report_links add column if not exists summary text;
alter table report_links add column if not exists link_status text;
alter table report_links add column if not exists checked_at timestamptz;
alter table report_links add column if not exists post_id text;
alter table report_links add column if not exists engagements integer;
alter table report_links add column if not exists posted_at timestamptz;

alter table report_people add column if not exists photo_url text;
alter table report_people add column if not exists wiki_url text;

alter table topic_interest add column if not exists rank_score numeric;
alter table topic_interest add column if not exists coverage_count integer;
alter table topic_interest add column if not exists recency numeric;
alter table topic_interest add column if not exists rank_index integer;

create table if not exists topic_bias_mix (
  observed_on date not null,
  report_slug text not null references reports (slug),
  left_share numeric not null default 0,
  center_share numeric not null default 0,
  right_share numeric not null default 0,
  unrated_share numeric not null default 0,
  rated_count integer not null default 0,
  primary key (observed_on, report_slug)
);

create table if not exists topic_sentiment (
  observed_on date not null,
  report_slug text not null references reports (slug),
  emotion text not null,
  score numeric not null,
  method text not null default 'lexicon-v1',
  primary key (observed_on, report_slug, emotion)
);

create table if not exists subdivisions (
  code text primary key,
  country_iso3 text not null,
  name text not null,
  kind text not null
);

insert into subdivisions (code, country_iso3, name, kind) values
  ('US-AL','USA','Alabama','state'),
  ('US-AK','USA','Alaska','state'),
  ('US-AZ','USA','Arizona','state'),
  ('US-AR','USA','Arkansas','state'),
  ('US-CA','USA','California','state'),
  ('US-CO','USA','Colorado','state'),
  ('US-CT','USA','Connecticut','state'),
  ('US-DE','USA','Delaware','state'),
  ('US-DC','USA','District of Columbia','district'),
  ('US-FL','USA','Florida','state'),
  ('US-GA','USA','Georgia','state'),
  ('US-HI','USA','Hawaii','state'),
  ('US-ID','USA','Idaho','state'),
  ('US-IL','USA','Illinois','state'),
  ('US-IN','USA','Indiana','state'),
  ('US-IA','USA','Iowa','state'),
  ('US-KS','USA','Kansas','state'),
  ('US-KY','USA','Kentucky','state'),
  ('US-LA','USA','Louisiana','state'),
  ('US-ME','USA','Maine','state'),
  ('US-MD','USA','Maryland','state'),
  ('US-MA','USA','Massachusetts','state'),
  ('US-MI','USA','Michigan','state'),
  ('US-MN','USA','Minnesota','state'),
  ('US-MS','USA','Mississippi','state'),
  ('US-MO','USA','Missouri','state'),
  ('US-MT','USA','Montana','state'),
  ('US-NE','USA','Nebraska','state'),
  ('US-NV','USA','Nevada','state'),
  ('US-NH','USA','New Hampshire','state'),
  ('US-NJ','USA','New Jersey','state'),
  ('US-NM','USA','New Mexico','state'),
  ('US-NY','USA','New York','state'),
  ('US-NC','USA','North Carolina','state'),
  ('US-ND','USA','North Dakota','state'),
  ('US-OH','USA','Ohio','state'),
  ('US-OK','USA','Oklahoma','state'),
  ('US-OR','USA','Oregon','state'),
  ('US-PA','USA','Pennsylvania','state'),
  ('US-RI','USA','Rhode Island','state'),
  ('US-SC','USA','South Carolina','state'),
  ('US-SD','USA','South Dakota','state'),
  ('US-TN','USA','Tennessee','state'),
  ('US-TX','USA','Texas','state'),
  ('US-UT','USA','Utah','state'),
  ('US-VT','USA','Vermont','state'),
  ('US-VA','USA','Virginia','state'),
  ('US-WA','USA','Washington','state'),
  ('US-WV','USA','West Virginia','state'),
  ('US-WI','USA','Wisconsin','state'),
  ('US-WY','USA','Wyoming','state'),
  ('US-PR','USA','Puerto Rico','territory'),
  ('US-VI','USA','U.S. Virgin Islands','territory'),
  ('US-GU','USA','Guam','territory'),
  ('US-AS','USA','American Samoa','territory'),
  ('US-MP','USA','Northern Mariana Islands','territory')
on conflict (code) do update set name = excluded.name, kind = excluded.kind;

select migration_audit_count('0030_dimensions', 'after');

do $$
declare rec record;
begin
  for rec in
    select phase, table_name, row_count from migration_audits
    where migration_name = '0030_dimensions' order by id
  loop
    raise notice '0030 % % %', rec.phase, rec.table_name, rec.row_count;
  end loop;
end $$;

drop function migration_audit_count(text, text);
