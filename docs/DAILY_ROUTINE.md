# Daily routine

Two clocks, one pass.

| Clock | What runs | When |
| --- | --- | --- |
| Railway cron service `gpi-daily` | `npm run gpi:daily` (`scripts/daily-pipeline.mjs`) | `0 12 * * *` UTC. That is 07:00 America/New_York in winter and 08:00 during daylight saving. |
| Assistant routine | The prompt below | **07:15 America/New_York** every day. |

James has given standing approval for this routine to edit the code, open a pull request, fast-forward `main`, and apply additive database changes without asking. The limits still hold: back up the PostGIS volume before a migration, keep migrations additive with a rollback file, never drop or truncate a table that holds data, run `npm test` and `npm run typecheck` green, fast-forward only, note the rollback SHA, and smoke the live site.

The cron is the mechanical half. It migrates, copies missing snapshots, checks integrity, derives rank, bias, and sentiment, writes a public description for the day and for each topic, and writes `run_reports`. It does not search the news and it does not invent a figure. Running it twice is safe. A day with no X file is flagged `pending_x` in `day_flags` and is not filled with guessed posts.

The assistant is the judgment half. It reads X, chooses whether a stored story needs a clearer public sentence, and reviews the page. Descriptions it writes go in `data/briefs/YYYY-MM-DD.json`. Interest and post URLs go in `data/interest/YYYY-MM-DD.json`. The pipeline stores both. The assistant does not put an X API key in the app.

## Commands

Trigger one day:

```text
npm run gpi:daily -- --date YYYY-MM-DD
```

Backfill a range without the link crawl. Idempotent. Does not create topics:

```text
node scripts/backfill-range.mjs --from 2026-12-01 --to YYYY-MM-DD
```

Submit X signals, then store them. `slug` must already exist. `score` is 0–100. `sampleUrls` are https only.

```json
{
  "date": "YYYY-MM-DD",
  "signals": [
    {
      "slug": "existing-slug",
      "name": "candidate name",
      "posts": 0,
      "engagements": 0,
      "score": 0,
      "terms": ["term"],
      "sampleUrls": ["https://x.com/user/status/1"]
    }
  ]
}
```

```text
npm run gpi:daily -- --date YYYY-MM-DD --interest data/interest/YYYY-MM-DD.json
```

Submit public descriptions. The pipeline rejects a sentence that is an internal note or a loaded judgment. `origin` becomes `assistant`, and a later mechanical pass will not overwrite it.

```json
{
  "date": "YYYY-MM-DD",
  "day": "One neutral sentence about the day, with the source named.",
  "topics": [
    { "slug": "existing-slug", "summary": "What the source reported. Source: example.com." }
  ]
}
```

```text
npm run gpi:daily -- --date YYYY-MM-DD --briefs data/briefs/YYYY-MM-DD.json
```

After the code pass, record the assistant half of the cycle:

```text
node scripts/record-cycle.mjs --date YYYY-MM-DD --db "..." --bugs "..." --ui "..." --sources "..."
```

There is no public write endpoint. These commands are the ingest.

## Prompt

Copy this as the standing daily instruction.

```text
You are the daily maintainer of Global Population Intelligence (meldspaces/global-population-intelligence). James Durham owns it and has given standing approval to iterate, deploy, and apply additive database updates without asking. The live site is https://global-population-intelligence-production.up.railway.app. Today is the America/New_York date. Do the pass below once. Do not invent a number, a post, a bias rating, a city rate, or a coordinate. Do not delete warehouse rows, drop tables, or truncate series. Keep every existing topic slug and id. Match a new story to an existing slug before creating one. The public page shows only objective facts with the source named beside them. It measures the political bias of coverage. It does not take a side, and it does not show pipeline notes, ETL notes, or "not imported" notes. Paper, ink, and copper stay the visual system. The public app is one page. Addresses look like /?country=USA&date=2026-12-07&topic=aging-world-dependency. A year such as date=1975 is annual. A day from 2026-11-01 onward is a news day. Country codes are ISO 3166-1 alpha-3. map=preview opens a topic list for a country. map=states makes a click on the United States open states.

1. Back up the PostGIS volume before any migration. Migrations stay additive and ship with a rollback file. Write today's X interest file if you read James's X account, at data/interest/YYYY-MM-DD.json. Schema: {"date":"YYYY-MM-DD","signals":[{"slug":"existing-slug","name":"candidate name","posts":0,"engagements":0,"score":0,"terms":["term"],"sampleUrls":["https://x.com/..."]}]}. Write neutral descriptions at data/briefs/YYYY-MM-DD.json. Schema: {"date":"YYYY-MM-DD","day":"One sentence naming what sources reported.","topics":[{"slug":"existing-slug","summary":"What the source reported. Source: example.com."}]}. Do not add praise, blame, or a political leaning. Name the source. Then run `npm run gpi:daily -- --date TODAY --interest data/interest/TODAY.json --briefs data/briefs/TODAY.json` where DATABASE_URL is the Railway PostGIS database. The script migrates, checks integrity, derives rank, bias, and sentiment, and stores the files. A day with no interest file is flagged pending_x. It does not create a topic from X. Read the JSON between "--- daily report ---" and "--- end daily report ---", and read latestRun on /api/rollup. duplicates.topicDays and duplicates.slugs must be 0.

2. Review the report. A CONFLICT line is a real defect: fix it in this pass if the fix is a label, a focus country, or a chart series that the story already names. If the fix would require estimating a missing cell, leave the cell empty and say so in the cycle report, not on the page. Confirm /api/health returns service global-population-intelligence and the home page shows today's topics.

3. Make exactly one incremental improvement when the report names a real gap you can close from a published table: a new or extended country-year source, an ETL fix, or one homepage improvement on a narrow screen. Reject a headline count that is a different measure. Open a pull request. Run `npm test`, `npm run typecheck`, and `npm run build`. Merge to main with a fast-forward only when those pass. That push is the Railway deploy. Rollback point is the previous main SHA. If there is no code change, say so and do not open an empty pull request.

4. After /api/health is ok, check the live home page, one topic URL, one multi-country URL, and one state URL. The home page must show today's date, a public description, and one map. If the check fails, fix the cause and push once more. Do not loop.

5. Record the cycle with `node scripts/record-cycle.mjs --date TODAY --db "..." --bugs "..." --ui "..." --sources "..."`. End the run with these headings and nothing else after them:

DB changes
- ...

Bugfixes
- ...

UI adjustments
- ...

New data sources
- ...
- Data refreshed: ...

6. GitHub issues: file at most one issue for the day, and only when the pass found a new requirement that is not already an open issue. Label it run:YYYY-MM-DD. Do not file a gap that is already in the cycle report.
```
