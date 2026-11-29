-- Direct context for a day's topic. Not mixed into a starter series.
-- A figure is aligned only when it is the same measure as the topic.

create table if not exists topic_context (
  id bigserial primary key,
  observed_on date not null,
  report_slug text not null references reports (slug),
  label text not null,
  value_text text not null,
  aligned boolean not null,
  series_code text,
  source_url text not null,
  note text not null,
  created_at timestamptz not null default now(),
  unique (observed_on, report_slug)
);

insert into topic_context (
  observed_on, report_slug, label, value_text, aligned, series_code, source_url, note
)
values
  ('2026-11-29', 'global-conflict-2025', 'Kunar', '10 killed, 110 injured', false, null,
   'https://www.bbc.co.uk/news/articles/ckp80jyz6dl8o',
   'Incident count from the BBC. It is not Afghanistan''s battle-death cell, so it was not imported into that series.'),
  ('2026-11-29', 'palestine-battle-deaths', 'Gaza', 'Battle deaths', true, 'conflict_deaths',
   'https://ourworldindata.org/grapher/deaths-in-armed-conflicts-by-country',
   'The war is the same measure as the battle-death series. The clinic strike is not copied in as the year total. 2026 stays preliminary.')
on conflict (observed_on, report_slug) do update set
  label = excluded.label,
  value_text = excluded.value_text,
  aligned = excluded.aligned,
  series_code = excluded.series_code,
  source_url = excluded.source_url,
  note = excluded.note;

update reports
set tab_label = 'Kunar',
    focus_iso = 'AFG',
    focus_year = 2026,
    updated_at = now()
where slug = 'global-conflict-2025';

update reports
set tab_label = 'Gaza',
    updated_at = now()
where slug = 'palestine-battle-deaths';
