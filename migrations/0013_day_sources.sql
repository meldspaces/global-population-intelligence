alter table series_index add column if not exists grain text not null default 'annual';

-- A dated page opens on the country that story is about.
-- Older sources stay. They are not the lead.

alter table topic_context add column if not exists focus_iso text;
alter table topic_context add column if not exists focus_year integer;

update topic_context set focus_iso = v.iso, focus_year = v.year
from (
  values
    ('2026-11-29', 'global-conflict-2025', 'AFG', 2026),
    ('2026-11-29', 'palestine-battle-deaths', 'PSE', 2026),
    ('2026-11-28', 'palestine-battle-deaths', 'PSE', 2026),
    ('2026-11-28', 'sudan-battle-deaths', 'SDN', 2025),
    ('2026-11-28', 'yemen-battle-deaths', 'YEM', 2025),
    ('2026-11-28', 'ukraine-battle-deaths', 'UKR', 2025),
    ('2026-11-28', 'cop31-and-temperature', 'PER', 2025),
    ('2026-11-25', 'global-conflict-2025', 'UKR', 2025)
) as v(day, slug, iso, year)
where topic_context.observed_on = v.day::date
  and topic_context.report_slug = v.slug;

insert into report_links (
  report_id, kind, title, url, author, account, published_on, excerpt,
  relevance, relevance_reason, bias_author, bias_account, bias_post
)
select r.id, 'article',
  'Afghanistan school blast kills 7 students, injures up to 99',
  'https://www.reuters.com/world/asia-pacific/explosion-reported-school-afghanistan-official-says-2026-11-28/',
  'Reuters', null, date '2026-11-28',
  'The Taliban interior ministry told Reuters that 7 students were killed and up to 99 injured.',
  90,
  'The other press count of the Kunar blast. It does not match the BBC count, so neither was imported.',
  'Unrated', 'Unrated', 'Unrated'
from reports r
where r.slug = 'global-conflict-2025'
on conflict (report_id, url) do update set
  excerpt = excluded.excerpt,
  relevance_reason = excluded.relevance_reason;
