-- Undo 0033. Drops the lookup and the gap log.
-- Does not clear date_key, country_code, or topic_slug values already stored on fact rows.
-- Run by hand. Do not run as part of deploy.

drop table if exists key_gaps;
drop table if exists country_alias;
