-- Rollback for 0030_dimensions.sql. Not applied on startup.
-- Moves the new dimension tables into archive and drops only columns this migration added.
-- Reports, findings, links, and people rows stay.

begin;

create schema if not exists archive;

do $$
begin
  if to_regclass('public.topic_bias_mix') is not null then
    alter table public.topic_bias_mix set schema archive;
  end if;
  if to_regclass('public.topic_sentiment') is not null then
    alter table public.topic_sentiment set schema archive;
  end if;
  if to_regclass('public.subdivisions') is not null then
    alter table public.subdivisions set schema archive;
  end if;
end $$;

alter table report_links drop column if exists og_image;
alter table report_links drop column if exists favicon_url;
alter table report_links drop column if exists summary;
alter table report_links drop column if exists link_status;
alter table report_links drop column if exists checked_at;
alter table report_links drop column if exists post_id;
alter table report_links drop column if exists engagements;
alter table report_links drop column if exists posted_at;

alter table report_people drop column if exists photo_url;
alter table report_people drop column if exists wiki_url;

alter table topic_interest drop column if exists rank_score;
alter table topic_interest drop column if exists coverage_count;
alter table topic_interest drop column if exists recency;
alter table topic_interest drop column if exists rank_index;

delete from migration_audits where migration_name = '0030_dimensions';

commit;
