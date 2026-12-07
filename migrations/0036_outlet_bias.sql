-- Outlet dimension and the coverage-bias split.
-- Leaning comes from Wikidata P1387 (CC0). No statement, or two that disagree, stays Unrated.
-- Rollback: migrations/rollback/0036_outlet_bias.sql

create table if not exists dim_outlet (
  outlet_key text primary key,
  name text not null,
  domain text not null,
  wikidata_id text,
  leaning text not null check (leaning in ('Left', 'Lean left', 'Center', 'Lean right', 'Right', 'Unrated')),
  alignment_qid text,
  alignment_label text,
  source text not null,
  source_url text,
  retrieved_on date not null,
  date_key text,
  country_code text,
  topic_slug text
);

create unique index if not exists dim_outlet_domain on dim_outlet (domain);
create index if not exists dim_outlet_leaning on dim_outlet (leaning);

alter table topic_bias_mix add column if not exists split jsonb;
alter table topic_bias_mix add column if not exists method text not null default 'wikidata-p1387-v1';
alter table topic_bias_mix add column if not exists story_count integer not null default 0;
alter table topic_bias_mix add column if not exists outlet_count integer not null default 0;
