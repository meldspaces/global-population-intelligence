# Warehouse changes

The production database is the existing Railway PostGIS volume. Schema changes are additive. A migration does not drop or truncate a table that already holds data.

## Snapshot before 0029

Volume backup of the PostGIS service, taken before `0029_topic_identity.sql` is applied:

- Name: `pre-0029-topic-identity`
- Id: `f93a4f6f-2a17-4c85-9c4a-8d8be5319db9`
- Taken: 2026-12-07T13:40:08Z
- Size: 930 MB

Restore that backup to undo the volume. The SQL rollback below undoes only migration 0029 and leaves every other table in place.

## 0029 topic identity

`migrations/0029_topic_identity.sql`

- Adds `reports.normalized_key`, filled from the existing slug. Slugs and ids are unchanged.
- Adds `topic_interest` for daily public-interest signals on an existing topic.
- If two findings share a topic slug on the same day, the extra row is copied to `archive.interest_findings`, its text is merged onto the canonical row, and the live copy of that extra row is removed. The archived row keeps the original id.
- Records `before` and `after` row counts in `migration_audits`. `GET /api/rollup` returns them as `migrationAudit`, plus `duplicates.topicDays` and `duplicates.slugs`.

Rollback, run by hand and not on startup: `migrations/rollback/0029_topic_identity.sql`. It copies archived findings back, moves `topic_interest` into the `archive` schema, and drops only the key and trigger this migration added.

## Observations load

`scripts/load-observations.mjs` copies the shipped country-year file into `observations` and fills a missing `locations.geom` from the map already in the app. It inserts only rows that are not stored. A second run inserts nothing. It skips itself when PostGIS is not installed, which is the embedded preview database. The web start runs it without blocking the site if it fails. The daily pipeline runs it and records a non-zero exit as a validation failure.

The atlas on the page still reads the shipped file, so a visitor sees every series even before this load finishes. The six original series are homicide, calories, conflict deaths, GDP per person, alcohol, and temperature. Later series are in the same file. The status bar lists every one of them for the selected country and year.

## Interest file

The daily assistant writes the file. The app does not call X.

```json
{
  "date": "2026-12-07",
  "signals": [
    {
      "slug": "aging-world-dependency",
      "name": "Aging world dependency",
      "posts": 40,
      "engagements": 12000,
      "score": 90,
      "terms": ["fertility", "dependency ratio"],
      "sampleUrls": ["https://x.com/example/status/1"]
    }
  ]
}
```

`slug` or `name` is required. `score` is 0–100. When it is omitted, the pipeline derives one from posts and engagements. `sampleUrls` must be `https` URLs. Pass the file with `npm run gpi:daily -- --interest data/interest/2026-12-07.json`, or set `GPI_INTEREST_FILE`, or leave `data/interest/YYYY-MM-DD.json` in the working tree.

A signal is stored only when it matches an existing topic slug. An unmatched name is reported and is not inserted as a new topic.
