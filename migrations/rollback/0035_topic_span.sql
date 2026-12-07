alter table dim_topic drop column if exists history_start;
alter table dim_topic drop column if exists last_seen;
alter table dim_topic drop column if exists first_seen;
