-- Undo 0031. Drops only the tables and columns that migration added.
-- Run by hand. Do not run as part of deploy.

alter table run_reports drop column if exists cycle_report;
alter table run_reports drop column if exists ui_adjustments;
drop table if exists day_flags;
drop table if exists topic_briefs;
drop table if exists day_briefs;
delete from migration_audits where migration_name = '0031_public_copy';
