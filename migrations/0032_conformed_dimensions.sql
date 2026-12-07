-- Conformed date, country, and topic keys.
-- Existing rows stay. Blank countries and findings with no slug stay null rather than being deleted.
-- Rollback: migrations/rollback/0032_conformed_dimensions.sql

create or replace function gpi_date_key(p_day date)
returns text
language sql
immutable
as $$
  select case
    when p_day is null then null
    when p_day >= date '2026-11-01' and p_day < date '2027-01-01' then 'D:' || to_char(p_day, 'YYYY-MM-DD')
    when extract(year from p_day)::int between 1 and 2026 then 'Y:' || extract(year from p_day)::int::text
    else null
  end
$$;

create table if not exists dim_date (
  date_key text primary key,
  grain text not null check (grain in ('year', 'day')),
  year integer not null check (year between 1 and 2026),
  day date,
  check (
    (grain = 'year' and day is null)
    or (
      grain = 'day'
      and day is not null
      and extract(year from day)::int = year
      and day >= date '2026-11-01'
      and day < date '2027-01-01'
    )
  )
);

create unique index if not exists dim_date_year_grain on dim_date (year) where grain = 'year';
create unique index if not exists dim_date_day on dim_date (day) where grain = 'day';
create index if not exists dim_date_grain_year on dim_date (grain, year);

insert into dim_date (date_key, grain, year, day)
select 'Y:' || year::text, 'year', year, null
from generate_series(1, 2026) as year
on conflict (date_key) do nothing;

insert into dim_date (date_key, grain, year, day)
select 'D:' || to_char(day, 'YYYY-MM-DD'), 'day', extract(year from day)::int, day
from generate_series(date '2026-11-01', date '2026-12-31', interval '1 day') as day
on conflict (date_key) do nothing;

create table if not exists dim_country (
  code text primary key,
  name text not null,
  level text not null check (level in ('country', 'region')),
  kind text not null default 'country',
  parent_code text references dim_country (code),
  iso3 text not null
);

create index if not exists dim_country_iso3 on dim_country (iso3);
create index if not exists dim_country_parent on dim_country (parent_code);

insert into dim_country (code, name, level, kind, iso3)
select distinct code, code, 'country', 'country', code
from (
  select iso3 as code from country_trends
  union select focus_iso from reports
  union select focus_iso from topic_context
  union select iso3 from place_sources
  union select iso3 from series_gaps
  union select country_iso3 from subdivisions
) as codes
where code ~ '^[A-Z]{3}$'
on conflict (code) do nothing;

insert into dim_country (code, name, level, kind, iso3)
values ('USA', 'United States', 'country', 'country', 'USA')
on conflict (code) do nothing;

insert into dim_country (code, name, level, kind, parent_code, iso3)
select code, name, 'region', kind, 'USA', country_iso3
from subdivisions
on conflict (code) do update set
  name = excluded.name,
  level = 'region',
  kind = excluded.kind,
  parent_code = excluded.parent_code,
  iso3 = excluded.iso3;

do $$
begin
  if to_regclass('public.locations') is not null then
    insert into dim_country (code, name, level, kind, iso3)
    select distinct on (iso3) iso3, name, 'country', 'country', iso3
    from locations
    where iso3 ~ '^[A-Z]{3}$'
    order by iso3, id
    on conflict (code) do update set name = excluded.name
    where dim_country.name = dim_country.code;
  end if;
end $$;

do $$
begin
  alter table dim_country add column geom geometry(Geometry, 4326);
exception
  when undefined_object then
    raise notice '0032 dim_country geometry skipped because PostGIS is not installed';
end $$;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'dim_country' and column_name = 'geom'
  ) and to_regclass('public.locations') is not null then
    update dim_country as country
    set geom = location.geom
    from locations as location
    where location.iso3 = country.code
      and country.level = 'country'
      and location.geom is not null
      and country.geom is null;
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'dim_country' and column_name = 'geom'
  ) and exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'subdivisions' and column_name = 'geom'
  ) then
    update dim_country as country
    set geom = subdivision.geom
    from subdivisions as subdivision
    where subdivision.code = country.code
      and subdivision.geom is not null
      and country.geom is null;
  end if;
end $$;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'dim_country' and column_name = 'geom'
  ) then
    execute 'create index if not exists dim_country_geom_idx on dim_country using gist (geom)';
  end if;
end $$;

create table if not exists dim_topic (
  slug text primary key,
  name text not null,
  report_id bigint unique references reports (id)
);

insert into dim_topic (slug, name, report_id)
select slug, title, id from reports
on conflict (slug) do update set name = excluded.name, report_id = excluded.report_id;

create index if not exists dim_topic_report on dim_topic (report_id);

create table if not exists data_sources (
  id serial primary key,
  name text not null unique
);

create table if not exists indicators (
  id serial primary key,
  code text unique not null,
  name text not null,
  unit text
);

create table if not exists observations (
  id bigserial primary key,
  year integer not null,
  location_id integer,
  indicator_id integer,
  value numeric,
  is_estimate boolean default false,
  confidence text,
  source_id integer,
  notes text
);

do $$
declare rel text;
begin
  foreach rel in array array[
    'public.day_briefs',
    'public.day_flags',
    'public.run_reports',
    'public.topic_briefs',
    'public.topic_interest',
    'public.topic_bias_mix',
    'public.topic_sentiment',
    'public.topic_trends',
    'public.topic_context',
    'public.story_snapshots',
    'public.interest_findings',
    'public.report_links',
    'public.report_people',
    'public.reports',
    'public.series_index',
    'public.series_gaps',
    'public.country_trends',
    'public.place_sources',
    'public.source_intake',
    'public.page_days',
    'public.observations',
    'public.subdivisions',
    'archive.interest_findings'
  ]
  loop
    execute format('alter table %s add column if not exists date_key text', rel);
    execute format('alter table %s add column if not exists country_code text', rel);
    execute format('alter table %s add column if not exists topic_slug text', rel);
  end loop;
end $$;

update day_briefs set date_key = gpi_date_key(observed_on) where date_key is null;
update day_flags set date_key = gpi_date_key(observed_on) where date_key is null;
update run_reports set date_key = gpi_date_key(observed_on) where date_key is null;
update series_index set date_key = gpi_date_key(observed_on) where date_key is null;
update page_days set date_key = gpi_date_key(observed_on) where date_key is null;

update reports
set topic_slug = slug,
    country_code = case when focus_iso ~ '^[A-Z]{3}$' then focus_iso else country_code end,
    date_key = coalesce(date_key, gpi_date_key(as_of))
where topic_slug is null or date_key is null or (country_code is null and focus_iso ~ '^[A-Z]{3}$');

update interest_findings
set topic_slug = report_slug,
    date_key = gpi_date_key(observed_on)
where report_slug is not null and (topic_slug is null or date_key is null);

update interest_findings
set date_key = gpi_date_key(observed_on)
where date_key is null;

update archive.interest_findings as finding
set topic_slug = finding.report_slug,
    date_key = gpi_date_key(finding.observed_on)
where finding.report_slug is not null
  and exists (select 1 from dim_topic as topic where topic.slug = finding.report_slug)
  and (finding.topic_slug is null or finding.date_key is null);

update archive.interest_findings
set date_key = gpi_date_key(observed_on)
where date_key is null;

update topic_briefs set topic_slug = report_slug, date_key = gpi_date_key(observed_on) where topic_slug is null or date_key is null;
update topic_interest set topic_slug = report_slug, date_key = gpi_date_key(observed_on) where topic_slug is null or date_key is null;
update topic_bias_mix set topic_slug = report_slug, date_key = gpi_date_key(observed_on) where topic_slug is null or date_key is null;
update topic_sentiment set topic_slug = report_slug, date_key = gpi_date_key(observed_on) where topic_slug is null or date_key is null;
update topic_trends set topic_slug = report_slug, date_key = gpi_date_key(observed_on) where topic_slug is null or date_key is null;
update story_snapshots set topic_slug = report_slug, date_key = gpi_date_key(observed_on) where topic_slug is null or date_key is null;

update topic_context
set topic_slug = report_slug,
    date_key = gpi_date_key(observed_on),
    country_code = case when focus_iso ~ '^[A-Z]{3}$' then focus_iso else country_code end
where topic_slug is null or date_key is null or (country_code is null and focus_iso ~ '^[A-Z]{3}$');

update place_sources
set topic_slug = report_slug,
    date_key = gpi_date_key(observed_on),
    country_code = case when iso3 ~ '^[A-Z]{3}$' then iso3 else country_code end
where topic_slug is null or date_key is null or country_code is null;

update country_trends
set date_key = gpi_date_key(observed_on),
    country_code = case when iso3 ~ '^[A-Z]{3}$' then iso3 else country_code end
where date_key is null or country_code is null;

update series_gaps
set date_key = gpi_date_key(observed_on),
    country_code = case when iso3 ~ '^[A-Z]{3}$' then iso3 else null end
where date_key is null or country_code is null;

update source_intake as intake
set date_key = gpi_date_key(intake.observed_on),
    topic_slug = topic.slug
from dim_topic as topic
where intake.topic_slug is null
  and (intake.topic = topic.slug or intake.topic = topic.name);

update source_intake set date_key = gpi_date_key(observed_on) where date_key is null;

update report_links as link
set topic_slug = report.slug,
    date_key = coalesce(link.date_key, gpi_date_key(link.published_on))
from reports as report
where link.report_id = report.id
  and (link.topic_slug is null or link.date_key is null);

update report_people as person
set topic_slug = report.slug,
    date_key = coalesce(person.date_key, gpi_date_key(report.as_of))
from reports as report
where person.report_id = report.id
  and (person.topic_slug is null or person.date_key is null);

update subdivisions
set country_code = code
where country_code is null and code in (select code from dim_country);

do $$
begin
  if to_regclass('public.locations') is not null then
    update observations as observation
    set country_code = location.iso3,
        date_key = 'Y:' || observation.year::text
    from locations as location
    where observation.location_id = location.id
      and location.iso3 in (select code from dim_country)
      and observation.year between 1 and 2026
      and (observation.country_code is null or observation.date_key is null);
  end if;
end $$;

create table if not exists topic_country (
  topic_slug text not null references dim_topic (slug),
  country_code text not null references dim_country (code),
  date_key text not null references dim_date (date_key),
  mentions integer not null default 1,
  primary key (topic_slug, country_code, date_key)
);

create index if not exists topic_country_country on topic_country (country_code, date_key);
create index if not exists topic_country_topic on topic_country (topic_slug, date_key);

insert into topic_country (topic_slug, country_code, date_key, mentions)
select topic_slug, country_code, date_key, count(*)::int
from (
  select report_slug as topic_slug, focus_iso as country_code, gpi_date_key(observed_on) as date_key
  from topic_context
  where report_slug is not null and focus_iso ~ '^[A-Z]{3}$' and gpi_date_key(observed_on) is not null
  union all
  select report_slug, iso3, gpi_date_key(observed_on)
  from place_sources
  where report_slug is not null and iso3 ~ '^[A-Z]{3}$' and gpi_date_key(observed_on) is not null
  union all
  select slug, focus_iso, gpi_date_key(as_of)
  from reports
  where focus_iso ~ '^[A-Z]{3}$' and gpi_date_key(as_of) is not null
) as mentions
where exists (select 1 from dim_topic topic where topic.slug = mentions.topic_slug)
  and exists (select 1 from dim_country country where country.code = mentions.country_code)
group by topic_slug, country_code, date_key
on conflict (topic_slug, country_code, date_key) do update set mentions = excluded.mentions;

create table if not exists topic_date (
  topic_slug text not null references dim_topic (slug),
  date_key text not null references dim_date (date_key),
  primary key (topic_slug, date_key)
);

create index if not exists topic_date_date on topic_date (date_key);

insert into topic_date (topic_slug, date_key)
select distinct topic_slug, date_key
from (
  select report_slug as topic_slug, gpi_date_key(observed_on) as date_key from interest_findings
  union select report_slug, gpi_date_key(observed_on) from topic_interest
  union select report_slug, gpi_date_key(observed_on) from topic_briefs
  union select slug, gpi_date_key(as_of) from reports
) as dated
where topic_slug is not null
  and date_key is not null
  and exists (select 1 from dim_topic topic where topic.slug = dated.topic_slug)
on conflict (topic_slug, date_key) do nothing;

do $$
declare rel text;
begin
  foreach rel in array array[
    'day_briefs',
    'day_flags',
    'run_reports',
    'topic_briefs',
    'topic_interest',
    'topic_bias_mix',
    'topic_sentiment',
    'topic_trends',
    'topic_context',
    'story_snapshots',
    'interest_findings',
    'report_links',
    'report_people',
    'reports',
    'series_index',
    'series_gaps',
    'country_trends',
    'place_sources',
    'source_intake',
    'page_days',
    'observations',
    'subdivisions'
  ]
  loop
    begin
      execute format(
        'alter table %I add constraint %I foreign key (date_key) references dim_date (date_key) deferrable initially deferred',
        rel, rel || '_date_key_fkey'
      );
    exception when duplicate_object then null;
    end;
    begin
      execute format(
        'alter table %I add constraint %I foreign key (country_code) references dim_country (code) deferrable initially deferred',
        rel, rel || '_country_code_fkey'
      );
    exception when duplicate_object then null;
    end;
    begin
      execute format(
        'alter table %I add constraint %I foreign key (topic_slug) references dim_topic (slug) deferrable initially deferred',
        rel, rel || '_topic_slug_fkey'
      );
    exception when duplicate_object then null;
    end;
    execute format('create index if not exists %I on %I (date_key)', rel || '_date_key_idx', rel);
    execute format('create index if not exists %I on %I (country_code)', rel || '_country_code_idx', rel);
    execute format('create index if not exists %I on %I (topic_slug)', rel || '_topic_slug_idx', rel);
  end loop;
  begin
    alter table archive.interest_findings
      add constraint archive_interest_findings_date_key_fkey
      foreign key (date_key) references dim_date (date_key) deferrable initially deferred;
  exception when duplicate_object then null;
  end;
  begin
    alter table archive.interest_findings
      add constraint archive_interest_findings_country_code_fkey
      foreign key (country_code) references dim_country (code) deferrable initially deferred;
  exception when duplicate_object then null;
  end;
  begin
    alter table archive.interest_findings
      add constraint archive_interest_findings_topic_slug_fkey
      foreign key (topic_slug) references dim_topic (slug) deferrable initially deferred;
  exception when duplicate_object then null;
  end;
  create index if not exists archive_interest_findings_date_key_idx on archive.interest_findings (date_key);
  create index if not exists archive_interest_findings_country_code_idx on archive.interest_findings (country_code);
  create index if not exists archive_interest_findings_topic_slug_idx on archive.interest_findings (topic_slug);
end $$;

create or replace view fact_observation as
select
  indicator.code as series,
  observation.country_code as iso3,
  observation.country_code as region,
  dated.grain,
  dated.year,
  dated.day,
  observation.value,
  indicator.unit,
  source.name as source,
  case when observation.is_estimate then 'estimate' else 'published' end as flag
from observations as observation
join dim_date as dated on dated.date_key = observation.date_key
left join indicators as indicator on indicator.id = observation.indicator_id
left join data_sources as source on source.id = observation.source_id;

create or replace function conform_observed_topic()
returns trigger
language plpgsql
as $$
begin
  if new.date_key is null then
    new.date_key := gpi_date_key(new.observed_on);
  end if;
  if new.topic_slug is null and new.report_slug is not null and exists (
    select 1 from dim_topic where slug = new.report_slug
  ) then
    new.topic_slug := new.report_slug;
  end if;
  return new;
end
$$;

create or replace function conform_topic_context_row()
returns trigger
language plpgsql
as $$
begin
  if new.country_code is null and new.focus_iso ~ '^[A-Z]{3}$' then
    insert into dim_country (code, name, level, kind, iso3)
    values (new.focus_iso, new.focus_iso, 'country', 'country', new.focus_iso)
    on conflict (code) do nothing;
    new.country_code := new.focus_iso;
  end if;
  return new;
end
$$;

create or replace function conform_observed_day()
returns trigger
language plpgsql
as $$
begin
  if new.date_key is null then
    new.date_key := gpi_date_key(new.observed_on);
  end if;
  return new;
end
$$;

create or replace function conform_country_row()
returns trigger
language plpgsql
as $$
begin
  if new.date_key is null then
    new.date_key := gpi_date_key(new.observed_on);
  end if;
  if new.country_code is null and new.iso3 ~ '^[A-Z]{3}$' then
    insert into dim_country (code, name, level, kind, iso3)
    values (new.iso3, new.iso3, 'country', 'country', new.iso3)
    on conflict (code) do nothing;
    new.country_code := new.iso3;
  end if;
  return new;
end
$$;

create or replace function conform_place_row()
returns trigger
language plpgsql
as $$
begin
  if new.date_key is null then
    new.date_key := gpi_date_key(new.observed_on);
  end if;
  if new.topic_slug is null then
    new.topic_slug := new.report_slug;
  end if;
  if new.country_code is null and new.iso3 ~ '^[A-Z]{3}$' then
    insert into dim_country (code, name, level, kind, iso3)
    values (new.iso3, new.iso3, 'country', 'country', new.iso3)
    on conflict (code) do nothing;
    new.country_code := new.iso3;
  end if;
  return new;
end
$$;

create or replace function conform_report_row()
returns trigger
language plpgsql
as $$
begin
  if new.topic_slug is null then
    new.topic_slug := new.slug;
  end if;
  if new.date_key is null then
    new.date_key := gpi_date_key(new.as_of);
  end if;
  if new.focus_iso ~ '^[A-Z]{3}$' then
    insert into dim_country (code, name, level, kind, iso3)
    values (new.focus_iso, new.focus_iso, 'country', 'country', new.focus_iso)
    on conflict (code) do nothing;
    new.country_code := new.focus_iso;
  end if;
  return new;
end
$$;

create or replace function conform_report_topic()
returns trigger
language plpgsql
as $$
begin
  insert into dim_topic (slug, name, report_id)
  values (new.slug, new.title, new.id)
  on conflict (slug) do update set name = excluded.name, report_id = excluded.report_id;
  return new;
end
$$;

create or replace function conform_report_child()
returns trigger
language plpgsql
as $$
declare
  slug text;
  as_of date;
begin
  select report.slug, report.as_of into slug, as_of
  from reports as report
  where report.id = new.report_id;
  if new.topic_slug is null then
    new.topic_slug := slug;
  end if;
  if new.date_key is null then
    if TG_TABLE_NAME = 'report_links' then
      new.date_key := coalesce(gpi_date_key(new.published_on), gpi_date_key(as_of));
    else
      new.date_key := gpi_date_key(as_of);
    end if;
  end if;
  return new;
end
$$;

do $$
declare rel text;
begin
  foreach rel in array array[
    'interest_findings',
    'topic_interest',
    'topic_briefs',
    'topic_bias_mix',
    'topic_sentiment',
    'topic_trends',
    'topic_context',
    'story_snapshots'
  ]
  loop
    execute format('drop trigger if exists %I on %I', rel || '_conform', rel);
    execute format(
      'create trigger %I before insert or update on %I for each row execute function conform_observed_topic()',
      rel || '_conform', rel
    );
  end loop;
end $$;

drop trigger if exists topic_context_country on topic_context;
create trigger topic_context_country
  before insert or update on topic_context
  for each row execute function conform_topic_context_row();

drop trigger if exists archive_interest_findings_conform on archive.interest_findings;
create trigger archive_interest_findings_conform
  before insert or update on archive.interest_findings
  for each row execute function conform_observed_topic();

do $$
declare rel text;
begin
  foreach rel in array array['day_briefs', 'day_flags', 'run_reports', 'series_index', 'page_days', 'source_intake']
  loop
    execute format('drop trigger if exists %I on %I', rel || '_conform', rel);
    execute format(
      'create trigger %I before insert or update on %I for each row execute function conform_observed_day()',
      rel || '_conform', rel
    );
  end loop;
end $$;

drop trigger if exists country_trends_conform on country_trends;
create trigger country_trends_conform
  before insert or update on country_trends
  for each row execute function conform_country_row();

drop trigger if exists series_gaps_conform on series_gaps;
create trigger series_gaps_conform
  before insert or update on series_gaps
  for each row execute function conform_country_row();

drop trigger if exists place_sources_conform on place_sources;
create trigger place_sources_conform
  before insert or update on place_sources
  for each row execute function conform_place_row();

drop trigger if exists reports_conform on reports;
create trigger reports_conform
  before insert or update on reports
  for each row execute function conform_report_row();

drop trigger if exists reports_topic_sync on reports;
create trigger reports_topic_sync
  after insert or update on reports
  for each row execute function conform_report_topic();

drop trigger if exists report_links_conform on report_links;
create trigger report_links_conform
  before insert or update on report_links
  for each row execute function conform_report_child();

drop trigger if exists report_people_conform on report_people;
create trigger report_people_conform
  before insert or update on report_people
  for each row execute function conform_report_child();

do $$
declare
  unkeyed_findings bigint;
  blank_gaps bigint;
  alpha2_days bigint;
begin
  select count(*) into unkeyed_findings from interest_findings where topic_slug is null;
  select count(*) into blank_gaps from series_gaps where country_code is null;
  select count(*) into alpha2_days from page_days where country <> '' and country_code is null;
  raise notice '0032 findings with no topic slug: %', unkeyed_findings;
  raise notice '0032 series gaps with no country key: %', blank_gaps;
  raise notice '0032 page days whose country header is not an iso3 key: %', alpha2_days;
end $$;
