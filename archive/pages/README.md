# Retired pages

These files were the multi-page topic, country, and report screens. The live app is one page, `/`, with `country`, `date`, and `topic` in the query string. Old paths redirect there.

`archive/components/country-data.tsx` was the country series screen. The same figures render in the warehouse section of the home page when the address carries a country and a year.

Nothing here is imported by the running app.

Also retired, and not imported:

- `archive/components/activity-map.tsx` was a second map. The home page keeps one map.
- `archive/components/day-posts.tsx` and `local-news.tsx` were unused lists. Posts and articles render from the topic evidence section.
- `archive/components/run-log.tsx` showed pipeline notes. Those notes stay in `run_reports` and are not rendered.
- `archive/components/featured.ts` was a hardcoded headline. The header sentence now comes from `day_briefs` and `topic_briefs`.
- `archive/components/status-bar.tsx` was the old series strip. The live strip is the ticker above the footer.
- `archive/components/topic-deck.tsx` was the extra topic list with its own country picker. The day's topics are the pills under the title. The deck's data query still runs so a topic can name more than one country.
- `archive/builder-scaffold/` is the unused app-builder skill dump.
- `archive/setup/` is the old host config.
