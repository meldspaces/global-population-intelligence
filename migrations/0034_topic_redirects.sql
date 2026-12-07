-- Old November slugs that were sentence fragments point at the event slug.
-- The old report row stays. This table does not delete topics.

create table if not exists topic_redirects (
  old_slug text primary key,
  new_slug text not null,
  recorded_at timestamptz not null default now()
);

create index if not exists topic_redirects_new_idx on topic_redirects (new_slug);
