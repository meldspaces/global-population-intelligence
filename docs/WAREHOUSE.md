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

## Rank formula

`rank_score = 100 * (0.50 * interest + 0.30 * coverage + 0.20 * recency)`

- interest is the stored X signal score, clamped to 0–100, divided by 100. It is 0 when no signal is stored.
- coverage is `ln(1 + cited links) / ln(21)`, capped at 1. Cited links are those with relevance of at least 60 that are not marked dead.
- recency is `exp(-days since the latest finding / 14)`.

Rank 1 is the highest score. `scripts/derive-context.mjs` writes `topic_interest.rank_score` and `rank_index`, `topic_bias_mix`, and `topic_sentiment`. Bias counts only marks that name a published rater. Sentiment is a word list in `scripts/lexicon.mjs`, not a model call.

## What the assistant still judges

The scripts do not choose the day's topics, read X, or write analysis. The assistant does that, then the scripts store and rank it. Each cycle should move one more judgment into a script when the rule is stable.

## GitHub issues

File at most one issue a day. Use it for a new requirement or a learning that is not already open. Label `run:YYYY-MM-DD`. Do not file the backlog.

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
