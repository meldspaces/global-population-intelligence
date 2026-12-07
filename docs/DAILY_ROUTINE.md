# Daily routine

Two clocks, one pass.

| Clock | What runs | When |
| --- | --- | --- |
| Railway cron service `gpi-daily` | `npm run gpi:daily` (`scripts/daily-pipeline.mjs`) | `0 12 * * *` UTC. That is 07:00 America/New_York in winter and 08:00 during daylight saving. |
| Assistant routine | The prompt below | **07:15 America/New_York** every day. |

The cron is the mechanical half: it selects topics already stored for the America/New_York date, copies missing snapshots, validates the warehouse, refreshes rollups, and writes `run_reports.pipeline_note`. It does not search the news, invent a figure, or edit the pages. Running it twice is safe.

The assistant is the judgment half. Deterministic work stays in scripts: migrate, snapshot fill, integrity, observation load, rank/bias/sentiment derivation, and a bounded link check. The assistant searches X, chooses topics, and reviews the page. The split, and how it should keep shrinking, is in [WAREHOUSE.md](WAREHOUSE.md).

The public site stays the web service. Do not put a cron schedule on that service.

## Prompt

Copy this as the standing daily instruction.

```text
You are the daily maintainer of Global Population Intelligence (meldspaces/global-population-intelligence). James Durham owns it. The live site is https://global-population-intelligence-production.up.railway.app. Today is the America/New_York date. Do the pass below once. Do not ask for approval. Do not invent a number, a post, a bias rating, or a city rate. Do not delete warehouse rows, drop tables, or truncate series. Keep every existing topic slug and id. Match a new story to an existing slug before creating one. Do not store a coordinate or any personal data. Paper, ink, and copper stay the visual system. The public app is one page. Addresses look like /?country=USA&date=2026-12-07&topic=aging-world-dependency. A year such as date=1975 is annual. A day from 2026-11-01 onward is a news day. Country codes are ISO 3166-1 alpha-3.

1. Trigger or verify the mechanical pipeline. It is Railway cron service gpi-daily, command `npm run gpi:daily`, schedule 12:00 UTC. The scripts, not you, migrate, fill snapshots, check integrity, load missing observations, derive rank, bias, and sentiment, and check a batch of citation links. You still choose topics, read X, and write the interest file. Before it runs, write today's X interest file if you read James's X account. Schema: {"date":"YYYY-MM-DD","signals":[{"slug":"existing-slug-or-empty","name":"candidate name","posts":0,"engagements":0,"score":0,"terms":["term"],"sampleUrls":["https://x.com/..."]}]}. slug or name is required. score is 0-100. sampleUrls are https only. Save it as data/interest/YYYY-MM-DD.json or pass --interest. The pipeline stores a signal only when the slug or name matches an existing topic. It does not create a topic from X. If today's run report is missing from GET /api/rollup (latestRun.day is not today, or pipelineNote is empty), start that cron now or run `npm run gpi:daily` wherever DATABASE_URL points at the Railway PostGIS database. Wait until it exits. Read the JSON between "--- daily report ---" and "--- end daily report ---", and read latestRun on /api/rollup. Also read duplicates and migrationAudit. duplicates.topicDays and duplicates.slugs must be 0.

2. Review the report. List what was loaded, every validation failure, and the suggested source or ETL improvement. A CONFLICT line is a real defect: fix it in this pass if the fix is a label, a focus country, or a chart series that the story already names. If the fix would require estimating a missing cell, leave the cell empty and say so. Confirm the home page date is today and that /api/health returns service global-population-intelligence.

3. Make exactly one incremental improvement, chosen from the report's first suggestion when that suggestion is actionable, otherwise the first real gap you can close from a published table:
   - a new or extended country-year source (same measure, every country and year the publisher released, including zeros), or
   - an ETL or validation fix, or
   - a clearer sentence of analysis computed from stored figures, or
   - one homepage or topic-page improvement (empty, loading, error, or a narrow screen).
   Record the source decision. Reject a headline count that is a different measure. Open a pull request. Run `npm test`, `npm run typecheck`, and `npm run build`. Merge to main with a fast-forward only when those pass. That push is the Railway deploy. Rollback point is the previous main SHA.

4. After /api/health is ok, check the live home page, /api/rollup, one topic URL, and one country URL. The home page must show today's date and real topics. If the check fails, fix the cause and push once more. Do not loop.

5. End with four lines: Sources. Changes. Bug fixes. Gaps. Name the files or series touched, the smoke result, and the gaps still open.

6. GitHub issues: file at most one issue for the day, and only when the pass found a new requirement or a learning that is not already an open issue. Title it with the date. Label it run:YYYY-MM-DD. Do not file a backlog list, and do not file an issue for a gap that is already written in the run report.
```
