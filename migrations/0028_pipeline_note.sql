-- Machine note from the daily pipeline. Narrative columns stay as the research pass wrote them.

alter table run_reports add column if not exists pipeline_note text;
