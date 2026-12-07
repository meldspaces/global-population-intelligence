-- Undo 0032. Drops the conformed keys, bridges, and dimensions.
-- Does not drop observations, reports, or any table that already held data.
-- Run by hand. Do not run as part of deploy.

drop view if exists fact_observation;

drop trigger if exists topic_context_country on topic_context;
drop trigger if exists archive_interest_findings_conform on archive.interest_findings;
drop trigger if exists country_trends_conform on country_trends;
drop trigger if exists series_gaps_conform on series_gaps;
drop trigger if exists place_sources_conform on place_sources;
drop trigger if exists reports_conform on reports;
drop trigger if exists reports_topic_sync on reports;
drop trigger if exists report_links_conform on report_links;
drop trigger if exists report_people_conform on report_people;

do $$
declare rel text;
begin
  foreach rel in array array[
    'interest_findings','topic_interest','topic_briefs','topic_bias_mix','topic_sentiment',
    'topic_trends','topic_context','story_snapshots','day_briefs','day_flags','run_reports',
    'series_index','page_days','source_intake'
  ]
  loop
    execute format('drop trigger if exists %I on %I', rel || '_conform', rel);
  end loop;
end $$;

drop function if exists conform_report_child();
drop function if exists conform_report_topic();
drop function if exists conform_report_row();
drop function if exists conform_place_row();
drop function if exists conform_country_row();
drop function if exists conform_topic_context_row();
drop function if exists conform_observed_day();
drop function if exists conform_observed_topic();
drop function if exists gpi_date_key(date);

drop table if exists topic_date;
drop table if exists topic_country;

do $$
declare rel text;
begin
  foreach rel in array array[
    'day_briefs','day_flags','run_reports','topic_briefs','topic_interest','topic_bias_mix',
    'topic_sentiment','topic_trends','topic_context','story_snapshots','interest_findings',
    'report_links','report_people','reports','series_index','series_gaps','country_trends',
    'place_sources','source_intake','page_days','observations','subdivisions'
  ]
  loop
    execute format('alter table %I drop constraint if exists %I', rel, rel || '_date_key_fkey');
    execute format('alter table %I drop constraint if exists %I', rel, rel || '_country_code_fkey');
    execute format('alter table %I drop constraint if exists %I', rel, rel || '_topic_slug_fkey');
    execute format('drop index if exists %I', rel || '_date_key_idx');
    execute format('drop index if exists %I', rel || '_country_code_idx');
    execute format('drop index if exists %I', rel || '_topic_slug_idx');
    execute format('alter table %I drop column if exists date_key', rel);
    execute format('alter table %I drop column if exists country_code', rel);
    execute format('alter table %I drop column if exists topic_slug', rel);
  end loop;
end $$;

alter table archive.interest_findings drop constraint if exists archive_interest_findings_date_key_fkey;
alter table archive.interest_findings drop constraint if exists archive_interest_findings_country_code_fkey;
alter table archive.interest_findings drop constraint if exists archive_interest_findings_topic_slug_fkey;
drop index if exists archive_interest_findings_date_key_idx;
drop index if exists archive_interest_findings_country_code_idx;
drop index if exists archive_interest_findings_topic_slug_idx;
alter table archive.interest_findings drop column if exists date_key;
alter table archive.interest_findings drop column if exists country_code;
alter table archive.interest_findings drop column if exists topic_slug;

drop table if exists dim_topic;
drop table if exists dim_country;
drop table if exists dim_date;
