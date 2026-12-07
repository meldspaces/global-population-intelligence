-- A topic lives across days. first_seen and last_seen are the news days on file.
-- history_start is a published year for the annual series, when one is known.
-- Existing rows stay. This does not delete a topic.

alter table dim_topic add column if not exists first_seen date;
alter table dim_topic add column if not exists last_seen date;
alter table dim_topic add column if not exists history_start integer;

update dim_topic as topic
set first_seen = span.first_day,
    last_seen = span.last_day
from (
  select report_slug as slug, min(observed_on) as first_day, max(observed_on) as last_day
  from interest_findings
  where report_slug is not null
  group by report_slug
) as span
where topic.slug = span.slug
  and (topic.first_seen is null or topic.last_seen is null);
