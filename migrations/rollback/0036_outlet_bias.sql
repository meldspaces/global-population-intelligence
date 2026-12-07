alter table topic_bias_mix drop column if exists outlet_count;
alter table topic_bias_mix drop column if exists story_count;
alter table topic_bias_mix drop column if exists method;
alter table topic_bias_mix drop column if exists split;
drop table if exists dim_outlet;
