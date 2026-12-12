-- Store the spread buckets used when a story is matched.
-- Existing rows stay. A later daily pass fills the columns from the same rules.

alter table interest_findings add column if not exists region text;
alter table interest_findings add column if not exists theme text;

comment on column interest_findings.region is
  'Spread bucket stored for the rail: americas, europe, asia, africa, middle-east, or unspecified.';
comment on column interest_findings.theme is
  'Spread bucket stored for the rail: conflict, migration, demographics, health, climate, economy, or unspecified.';
