# Daily process

Two parts, one day. **Population intelligence** is the Grok automation. It runs at 07:00 America/New_York and is the only job that adds a topic, a new source, or a change to the pages. The server does the rest. It does not ask for approval before it edits the warehouse or deploys.

When the site starts, after migrations, `scripts/server-maintain.mjs` fills any missing country snapshot for a day and a series already on file. It does not search the news and it does not change the layout. A push to `main` starts that step on Railway.

![Daily process](daily-process.svg)

## Population intelligence

- If a day after 5 December 2026 was missed, record that day before the new one. Days already recorded are not repeated.
- Search that day's press, national and local outlets, and public posts on X. Record 5 to 10 topics. Store the country, and a city only when the source names it. A post is stored with the day it was published. It does not become a country-year figure.
- Add a source only when it is new. Do not re-import a series already in the warehouse. The server copies the snapshot onto a topic day that is missing one.
- A page change belongs in this pass: the map, the chart, the wording, the address. The story without a country code stays the whole story. A country code on the address only opens that country.
- Run `node scripts/warehouse-integrity.mjs` before the push. It checks the warehouse and, on the production database, fills a published cell that the chart is missing. It also makes the map country and the chart series match the story. A `CONFLICT` line is fixed in this pass. An empty published cell stays empty.
- Push `main`. That push is the Railway deploy. The server then runs the predictable import. When health returns ok, run `npm run gpi:smoke`. The home page must show that morning's date. If the smoke check fails, fix the cause and push once more. The morning is not done until that check passes.
- Write the Daily runs row: sources, assignments, backfill, pages, the smoke result, and the gaps still open.

Nothing in the warehouse is deleted. A headline count is not written into a table unless it is the same measure. Coordinates are not stored.
