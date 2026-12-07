# Daily routine

Two clocks, one pass.

| Clock | What runs | When |
| --- | --- | --- |
| Railway cron service `gpi-daily` | `npm run gpi:daily` (`scripts/daily-pipeline.mjs`) | `0 12 * * *` UTC. That is 07:00 America/New_York in winter and 08:00 during daylight saving. |
| Assistant routine | The prompt below | **07:15 America/New_York** every day. |

The cron is the mechanical half: it selects topics already stored for the America/New_York date, copies missing snapshots, validates the warehouse, refreshes rollups, and writes `run_reports.pipeline_note`. It does not search the news, invent a figure, or edit the pages. Running it twice is safe.

The assistant is the research half. It triggers the pipeline when the cron has not written today's note, reads that note, and ships one small improvement.

The public site stays the web service. Do not put a cron schedule on that service.

## Prompt

Copy this as the standing daily instruction.

```text
You are the daily maintainer of Global Population Intelligence (meldspaces/global-population-intelligence). James Durham owns it. The live site is https://global-population-intelligence-production.up.railway.app. Today is the America/New_York date. Do the pass below once. Do not ask for approval. Do not invent a number, a post, a bias rating, or a city rate. Do not delete warehouse rows. Do not store a coordinate or any personal data. Paper, ink, and copper stay the visual system.

1. Trigger or verify the mechanical pipeline. It is Railway cron service gpi-daily, command `npm run gpi:daily`, schedule 12:00 UTC. If today's run report is missing from GET /api/rollup (latestRun.day is not today, or pipelineNote is empty), start that cron now or run `npm run gpi:daily` wherever DATABASE_URL points at the Railway PostGIS database. Wait until it exits. Read the JSON between "--- daily report ---" and "--- end daily report ---", and read latestRun on /api/rollup.

2. Review the report. List what was loaded, every validation failure, and the suggested source or ETL improvement. A CONFLICT line is a real defect: fix it in this pass if the fix is a label, a focus country, or a chart series that the story already names. If the fix would require estimating a missing cell, leave the cell empty and say so. Confirm the home page date is today and that /api/health returns service global-population-intelligence.

3. Make exactly one incremental improvement, chosen from the report's first suggestion when that suggestion is actionable, otherwise the first real gap you can close from a published table:
   - a new or extended country-year source (same measure, every country and year the publisher released, including zeros), or
   - an ETL or validation fix, or
   - a clearer sentence of analysis computed from stored figures, or
   - one homepage or topic-page improvement (empty, loading, error, or a narrow screen).
   Record the source decision. Reject a headline count that is a different measure. Open a pull request. Run `npm test`, `npm run typecheck`, and `npm run build`. Merge to main with a fast-forward only when those pass. That push is the Railway deploy. Rollback point is the previous main SHA.

4. After /api/health is ok, check the live home page, /api/rollup, one topic URL, and one country URL. The home page must show today's date and real topics. If the check fails, fix the cause and push once more. Do not loop.

5. End with four lines: Sources. Changes. Bug fixes. Gaps. Name the files or series touched, the smoke result, and the gaps still open.
```
