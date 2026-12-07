-- Lookup used to generate country keys, and a log of rows that cannot be keyed without a guess.
-- Existing fact rows stay. Rollback: migrations/rollback/0033_generate_keys.sql

create table if not exists country_alias (
  alias text primary key,
  iso3 text not null
);

create index if not exists country_alias_iso3 on country_alias (iso3);

create table if not exists key_gaps (
  table_schema text not null,
  table_name text not null,
  row_key text not null,
  key_name text not null check (key_name in ('date_key', 'country_code', 'topic_slug')),
  reason text not null,
  recorded_at timestamptz not null default now(),
  primary key (table_schema, table_name, row_key, key_name)
);

create index if not exists key_gaps_table on key_gaps (table_schema, table_name, key_name);
