# Daily routine

Two clocks, one pass.

| Clock | What runs | When |
| --- | --- | --- |
| Railway cron service `gpi-daily` | `npm run gpi:daily` (`scripts/daily-pipeline.mjs`) | `0 12 * * *` UTC. That is 07:00 America/New_York in winter and 08:00 during daylight saving. |
| Assistant routine | The prompt below | **07:15 America/New_York** every day. |

James has given standing approval for this routine to edit the code, open a pull request, fast-forward `main`, and apply additive database changes without asking. The limits still hold: back up the PostGIS volume before a migration, keep migrations additive with a rollback file, never drop or truncate a table that holds data, run `npm test` and `npm run typecheck` green, fast-forward only, note the rollback SHA, and smoke the live site.

The cron is the mechanical half. It migrates, copies missing snapshots, checks integrity, derives rank, bias, and sentiment, runs the coverage audit and the published-source backfill, generates conformed keys, writes a public description for the day and for each topic, and writes `run_reports`. It does not search the news and it does not invent a figure. Running it twice is safe. A day with no X file is flagged `pending_x` in `day_flags` and is not filled with guessed posts. A missing `data/news/YYYY-MM-DD.json` for the America/New_York day fails the pass with `[news] MISSING`. An interest file that contains an `x.com/example` or `twitter.com/example` URL is rejected.

A topic is one story over time, not a new row each day. The public name is two to five words (`Ukraine war`, `Fertility treatment limits`). The day's rail keeps a geographic and thematic spread: at most two stories from the same region and two from the same theme when another region or theme is available. A day that only has one theme still fills the floor. Region and theme are inferred from the topic text and its focus country, then stored on `interest_findings.region` and `interest_findings.theme`. The rail reads those stored fields, so a later pass can see why a story was kept. Continuing topics are matched before a new slug is created. The longer headline stays the summary. `dim_topic` stores `first_seen`, `last_seen`, and an optional `history_start` year when a published series has one (Ukraine's armed conflict starts in 2014). A new story is matched to a continuing topic by its normalized key, the country or entity it names, and keyword overlap. A topic row is created only when nothing matches. The same story on a later day attaches to that slug. Older slugs for the same story redirect and stay in the table. Each day the pass also refreshes which countries and which series belong to the topic. When that topic is selected, the date control shows its years and its news days, play steps through that span, and a date outside the span snaps to the nearest covered day. An annual year on that span shows the published series, such as conflict deaths for Ukraine.

Coverage bias is the split of stories and of outlets across leanings. The leaning is Wikidata P1387, stored on `dim_outlet` with the retrieval date. A missing or conflicting statement stays Unrated. The method is `docs/BIAS.md`. The main map toggles up to five countries. Only the United States drills down to states, on that same map.

## What the cron does, and what the assistant still judges

The cron is deterministic. It does not call a model. After it stores the day's files it checks public titles and writes every empty title, sentence title, numeric suffix, trailing "report", and generic "Deaths", "Attack", or "event" name into the run report. `npm run gpi:daily` migrates, loads observations and outlets, derives rank, bias, and sentiment, validates interest and news files (an example X URL is rejected; a missing news file for today fails the pass), matches continuing topics, stores `region` and `theme`, enforces the spread, audits coverage, backfills published cells, and generates keys. `npm test` runs the regressions named below. `npm run gpi:smoke` checks the live page.

The assistant does the judgment the scripts cannot: read the day's press and X, write `data/interest` and `data/news` and `data/briefs` on the `data` branch, decide whether a new published table is the same measure, and make one targeted code change when a check names a real gap. It does not re-derive rank, bias, keys, or the spread by hand.

The smoke gate is `npm run gpi:smoke` and these regressions: `scripts/scroll-hold.test.mjs` (desktop and iPhone 14, scroll stays within 10px), `scripts/header-pills.test.mjs` (28px pills and topic reset), `scripts/topic-select.test.mjs` (filters clear, then countries, span, and series are chosen from the stored articles), `scripts/multi-series.test.mjs` (three or more series, URL, scroll), `scripts/share-card.test.mjs` (`/api/og` returns a PNG and the page head keeps the dynamic card), `scripts/daily-plan.test.mjs` (the rail spreads region and theme), and `scripts/public-copy.test.mjs`. `npm run gpi:coverage` and `npm run gpi:keys` stay in the cron. Coverage gaps stay empty. Keys that cannot be filled without a guess stay in `key_gaps`.

The assistant is the judgment half. It reads X, chooses whether a stored story needs a clearer public sentence, and reviews the page. Descriptions it writes go in `data/briefs/YYYY-MM-DD.json`. Interest and post URLs go in `data/interest/YYYY-MM-DD.json`. The pipeline stores both. The assistant does not put an X API key in the app.

Every new ETL table uses the conformed keys: `date_key` on `dim_date`, `country_code` on `dim_country`, and `topic_slug` on `dim_topic`. A year is `Y:YYYY`. A day from 2026-11-01 is `D:YYYY-MM-DD`. A region is `US-FL` with parent `USA`. The daily cron and the ingest path run `npm run gpi:keys`, which fills those columns from a date, a country name or ISO code, a map point, or a topic slug already stored on the row. A row that cannot be keyed without a guess is written to `key_gaps` and left empty. `npm test` fails if a new warehouse table is missing those columns.

## Commands

Trigger one day:

```text
npm run gpi:daily -- --date YYYY-MM-DD
```

Backfill a range without the link crawl. Idempotent. Does not create topics:

```text
node scripts/backfill-range.mjs --from 2026-12-01 --to YYYY-MM-DD
```

The assistant does not have `DATABASE_URL` and does not need a shell. Commit the JSON files to the `data` branch with the GitHub API. The 12:00 UTC cron reads that branch and upserts every interest file and every brief file, including 2026-12-01 through 2026-12-07 when those files appear. A commit on `data` does not redeploy the site by itself. If a web deploy starts after those files exist, `scripts/ingest-day-files.mjs` runs in the background and upserts news, interest, and briefs again, so a file committed after the cron is not left unloaded. Interest sample links and post links must be X status URLs. A slug that is not on that day's news file is written into the run report.

`GPI_DATA_TOKEN` is the optional Railway variable for a private repository. It is unset while the repository is public. `GPI_DATA_BRANCH` defaults to `data`.

Submit X signals and posts. `slug` must already exist. `score` is 0–100. `url` and `sampleUrls` are https. `postId` is the status id. `handle` is the account. `engagements` is a count. `postedAt` is an ISO timestamp.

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
You are the daily maintainer of Global Population Intelligence (meldspaces/global-population-intelligence). James Durham owns it and has given standing approval to iterate, deploy, and apply additive database updates without asking. Every new ETL table must use the conformed date, country, and topic keys (`date_key`, `country_code`, `topic_slug`). The live site is https://global-population-intelligence-production.up.railway.app. Today is the America/New_York date. Do the pass below once. Do not invent a number, a post, a bias rating, a city rate, or a coordinate. Do not delete warehouse rows, drop tables, or truncate series. Keep every existing topic slug and id. Match a new story to an existing slug before creating one. The public page shows only objective facts with the source named beside them. It measures the political bias of coverage. It does not take a side, and it does not show pipeline notes, ETL notes, or "not imported" notes. Paper, ink, and copper stay the visual system. The public app is one page. Addresses look like /?country=USA&date=2026-12-07&topic=aging-world-dependency. A year such as date=1975 is annual. A day from 2026-11-01 onward is a news day. Country codes are ISO 3166-1 alpha-3. map=preview opens a topic list for a country. map=states makes a click on the United States open states.

1. Back up the PostGIS volume before any migration. Migrations stay additive and ship with a rollback file. You do not have DATABASE_URL and you do not run a shell. Commit today's files to the `data` branch with the GitHub API, not to `main`. Paths: data/interest/YYYY-MM-DD.json and data/briefs/YYYY-MM-DD.json. Interest schema: {"date":"YYYY-MM-DD","signals":[{"slug":"existing-slug","name":"candidate name","posts":0,"engagements":0,"score":0,"terms":["term"],"sampleUrls":["https://x.com/..."]}],"posts":[{"slug":"existing-slug","url":"https://x.com/user/status/1","postId":"1","handle":"user","engagements":0,"postedAt":"YYYY-MM-DDTHH:MM:SSZ"}]}. Brief schema: {"date":"YYYY-MM-DD","day":"One sentence naming what sources reported.","topics":[{"slug":"existing-slug","summary":"What the source reported. Source: example.com."}]}. Do not add praise, blame, or a political leaning. Name the source. The 12:00 UTC cron reads the whole `data` branch and stores every file, including any day from 2026-12-01 onward that was missing. A day with no interest file stays pending_x. It does not create a topic from X. After 12:00 UTC, read latestRun on /api/rollup. duplicates.topicDays and duplicates.slugs must be 0.

2. Review the report, including coverage from `npm run gpi:coverage` and from /api/health, and the backfill step `npm run gpi:backfill`. The cron runs both and writes the result into the run report. Check which years 1930-2026 each series still lacks, and which days since 2026-11-01 have no interest file. Backfill a missing or invalid cell only from a published source file. A UN projection is stored with the projection flag and shown with that label. Where the publisher has not released that year, leave the gap and say so. Do not interpolate and do not invent a value. A CONFLICT line is a real defect: fix it in this pass if the fix is a label, a focus country, or a chart series that the story already names. If the fix would require estimating a missing cell, leave the cell empty and say so in the cycle report, not on the page. Confirm /api/health returns service global-population-intelligence and the home page shows today's topics.

3. Make exactly one incremental improvement when the report names a real gap you can close from a published table: a new or extended country-year source, an ETL fix, or one homepage improvement on a narrow screen. Reject a headline count that is a different measure. Open a pull request. Run `npm test`, `npm run typecheck`, and `npm run build`. Merge to main with a fast-forward only when those pass. That push is the Railway deploy. Rollback point is the previous main SHA. If there is no code change, say so and do not open an empty pull request.

4. After /api/health is ok, check the live home page, one topic URL, one multi-country URL, and one state URL. The home page must show today's date, a public description, and one map. If the check fails, fix the cause and push once more. Do not loop.

5. Commit data/cycle/TODAY.json on the `data` branch with dbChanges, bugfixes, uiAdjustments, sources, and refreshed as arrays of short lines. The cron stores that file on run_reports. End the run with these headings and nothing else after them:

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
