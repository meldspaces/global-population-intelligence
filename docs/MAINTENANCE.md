# Maintenance

One daily pass. It keeps the pages, grows the warehouse from that day's topics, and enriches the topic pages already on file. It does not rebuild the product.

The research trigger is the assistant routine in [DAILY_ROUTINE.md](DAILY_ROUTINE.md). It runs once a day at 07:15 America/New_York. The mechanical warehouse command is `npm run gpi:daily`, also scheduled as Railway cron `gpi-daily` at 12:00 UTC ([deploy/railway-cron.toml](../deploy/railway-cron.toml)). "The workflow" means that routine plus that command plus the server import below. Do not add a second research job, and do not put a cron schedule on the public web service. If the routine is missing, recreate it at the same hour with [DAILY_ROUTINE.md](DAILY_ROUTINE.md) as the prompt. Blockchain News is a separate paused job. Leave it alone.

Country statistics live at `/countries/ISO3`. The title names the country and, when a table is open, that table. Population and life expectancy are already on file from 1950. Do not re-import them unless a later year was published. An overlay is drawn only when both series share a year for the country on the page.

No approval is required. The pass edits the warehouse and deploys the page change on its own. That includes a new source, a corrected cell, a gap it can fill from a published file, and a change that makes the analysis, the chart, or the map clearer. It does not wait, and it does not ask. It still does not invent a number, delete a row, or store a precise location.

Population intelligence covers what is not yet predictable: a new topic, a new source, and a change to the pages. The server covers what is predictable. On every start, after migrations, `scripts/server-maintain.mjs` copies the latest stored snapshot onto a topic day that is missing one. It does not search the news, add a series, or change the layout. Do not do that copy by hand.

The pass is drawn in [docs/DAILY_PROCESS.md](DAILY_PROCESS.md).

## Continuity

The pass is daily, and it is global. If a day was missed, record that day before touching the new one. Do not skip ahead.

After the topics are chosen, vet one country-year source for the lead topic and update any series already on file that is the same measure, but only where a cell is missing or wrong. A new series is added for every country and year the publisher released, including zeros. `country_trends` is refreshed for every country in that series, not only the country in the headline. A country the file skips stays empty.

The home page filters by country and by recorded day. The country field is the geo filter. The slider is the timelapse. Both read stored rows. Neither invents a topic for a country that has none.

Each pass stores the places a source names. A country row is written first. A city, region, or site is added under that country only when the source names it. Older place rows stay, so a topic gathers cities over time. A city without a statistical table stays a citation. Do not invent a city rate, and do not draw a city boundary that is not in a boundary file. One older topic that already has a country but no city gets a new stored source when that day's record names a city. That is how quality improves for topics that are no longer on the rail.

A series is assigned only to the country the story is about, and only when that country has a row. A global table is not opened on the United States. A post from X or a local account is stored on the topic with the day the post was published. The home map counts topics by country for the selected day. `country_trends.observed_on` is the day that snapshot was taken. A later pass appends a new date. It does not move an old one.

## No data bias

The topic picks which subject to look at. It does not pick the result.

- A source is a statistical table with one definition for every country and year. Prefer the publisher that already backs the series: Our World in Data, UN, World Bank, FAO, WHO, UCDP.
- Add every country-year the source published. Do not drop a country, a year, or a zero because it weakens the day's story.
- Do not mix a second measure into an existing series. A news count, a ministry claim, or a wartime study stays a citation until it is the same indicator.
- If the source has no row, leave the cell empty and say so. Do not estimate a number to fill a gap.
- The left/right scale on a report is about the author, the account, and the post. It is never applied to a figure. No published rating means Unrated. Do not invent one.

## Ship

The pass is not finished until `main` is pushed. Railway deploys from that push, runs migrations at start, and serves the new day. There is no other host. Run `node scripts/sync-tracker.mjs` before the push so the GitHub milestone for that date matches what shipped.

The warehouse must grow on that push. Growth is a new country-year series, or new years appended to a series already stored. A rejected headline is not growth. If the lead topic has no table, record the rejection and take the next topic that has one. Do not import a file already stored.

Then close one open gap. Read `series_gaps` and the cells a source skipped. Search for a published table that fills one of them. If it is the same measure, append or correct. If none is published, write the gap again as still empty. Do not estimate it. A gap can stay open for many days. It is not deleted.

## Enrich the topic pages

Data discovery is not finished when the file is stored. The same pass uses it to improve the pages.

- For each topic that day, write the analysis from the sources just stored. Say what the table measures, the latest year, and that an incident count was not imported. Do not invent a sentence to fill a thin page.
- Add the day's article and, when a public post is the reason the topic was chosen, a social link. Score relevance. Bias stays Unrated unless a published rating exists. Do not invent a left or right score.
- Refresh `topic_trends.fact_check` for that topic and for one older page on the same subject when the new source changes what that page can say. Keep the older day. Do not delete it.
- Add a city, region, or site under its country when the source names one. A topic that already has a country and no city gets that place. A city stays a citation until a boundary file and a matching statistic exist.
- Rank the chart for the focused country with the topic's own table first, then the same subject, then the rest. A series with no row stays selectable and says so.
- Open the home page and one topic page at 428 pixels wide. If the rail, the country field, the chart, the map, or a place note overflows, fix that scale in the same commit. Do not change the theme.

Write one `run_reports` row for the day. It names the sources added, the pages enriched, the bug fixes, and the gaps still open. The home page shows that row. End the Grok run with the same four lines so the notification is the report.

A viewer can be placed by the country the network sends, or by a location they choose. Keep the country only. Do not store coordinates, an address, or a precise point. Feature topics for that country and keep the global rail. The analysis stays in English. Show the country name in the viewer's language as well. Do not invent a translation of a figure.

## Assign and backfill

Do not stop at one file. For each topic, in public-interest order, search the published record for every country-year table that could belong to that story. Score each one. Record the decision in `source_intake`.

- Same definition as the story's measure: assign it first in `reports.series_codes` and set `topic_context.aligned` true. It is the annual table.
- A different measure that is still about the same country and the same story: assign it next, at most two. `aligned` stays false. The page opens on the overlay of the annual table and the first of these. The caption says they are different measures and that the correlation is not a cause.
- No shared subject: reject it. Do not put it on the chart to fill space.

Then backfill. Compare the publisher's country-years with the rows already stored. Insert only the pairs that are missing. If the file has a later year than the warehouse, append that year for every country in the file. If a country is missing and the file has it, append that country. Leave a skipped cell empty. Do not replace a cell that already matches. Correct a cell only when it is wrong, and name that correction in the run report. Refresh `country_trends` for every series that gained a row. Do not reload `earthquake_deaths`, `disaster_deaths`, `food_insecurity`, or `refugee_asylum` unless the publisher has released a year or a country that is not stored yet.

The public host stays the Railway URL until a domain is provided. Do not invent one. When a domain is set, change `SITE_URL` in the same commit as the smoke target and deploy once.

## Bug check

Before the push, run `npm run gpi:daily` when `DATABASE_URL` is the production database, plus `npm run typecheck`, and `npm test`. The daily command includes the integrity check. The integrity check is part of the pass. It reads the production warehouse when `DATABASE_URL` is set, and it runs again when the server starts. It copies a missing story country onto the map, puts a named series on that story's chart, and fills a country snapshot only when the published file already has the cell. An empty cell is logged and left empty. A line that starts with `CONFLICT` disagrees with the analysis, the chart, or the map. Fix that line in this pass. Do not invent a number to clear it. Do not deploy a failing typecheck.

Push `main`. That push is the deploy. Wait until `GET /api/health` returns ok, then run `npm run gpi:smoke`. The smoke check is part of the pass, not a follow-up. It checks health, that the home page is that morning's date in America/New_York, the footer, the sitemap, one story, one country address, and 23 November. If it fails, fix the cause and push once more. Do not loop. The morning is not done until the live home page shows that day's topics and the smoke check passes. Record the result under bug fixes in `run_reports`. A clean smoke with nothing to fix still says so.

## What one pass does

Before a topic is published, name the country or countries in the story and set `topic_context.focus_iso`. The map opens on those countries. Link a warehouse series only when it is relevant context for that subject. If the day's count is not that measure, leave `aligned` false and do not write the count into the table. Update a warehouse cell only when it is missing or wrong. Do not delete a row to make the page look complete.

The day's topics and their context choose the search. Do not start from a table already on file, and do not treat any current series as the default. A new subject gets its own series. Append every country-year, or correct a cell and keep the prior row. Do not delete warehouse data.

1. Read the public record in the press and on social media. Store both. Set `interest_findings.channel` to `press` or `social`. A post can choose a topic. It cannot supply a country-year figure unless it is itself a published statistical table. Do not delete older findings.
2. The home rail lists 5 to 10 topics with a finding on that date, ordered by that day's public interest. Ten is the maximum shown. Five is the minimum recorded. Do not pad the rail with a series already on file, and do not invent a topic to reach five. If the day is still short, keep searching the public record. Past dates stay in `interest_findings`, `topic_context`, `story_snapshots`, and `series_index`. The slider and the calendar read those dates back.
3. After the day's topics are identified, work through them in public-interest order, lead topic first. For each topic, look for a new published country-year table of that subject, vet it, and import it only if it passes. One new file for the lead topic is required every pass. Further topics get a source when one is found. Record every decision in `source_intake`: `added` or `rejected`, with the reason. If the table is new, add it under its own code and build its rows in the warehouse and in `country_trends`. If it is the same measure as a series already stored, append the new country-years or correct a cell that is wrong, and refresh that series' `series_index` and `country_trends` rows. If it is a different measure, or two sources disagree, record `rejected` and leave the cells unchanged. Do not start from a series already on file. Do not treat any current table as the default.
4. If no such table exists, write `topic_context` with `aligned = false` and the country in `focus_iso`. The map still opens on that country. A series linked only as context is labeled context on file. It is not presented as the day's count.
5. If a series already stored is the same measure, write `topic_context` with `aligned = true` and name it. Do not replace its cells with the day's headline.
6. Refresh `series_index` for every series on file, not as a way to choose the topic. Insert today's coverage row. Do not delete an older check. Recompute `country_trends` for the day's focus countries from the warehouse: latest year, prior year, and the change. Append that day's snapshot. If a country has no row, leave it out. Do not store a zero to fill the gap. The topic chart lists every series for the focused country, ranked with the topic's own table first, then the same subject, then the rest. A series with no row stays selectable and says so.
7. Set the tab label to the topic, not to a dataset name.
8. Write `topic_trends` for each topic that day. A topic that stays on top keeps the same page. Do not delete the earlier day. Sources tied to that day lead the page. Older sources stay under "Earlier on this page." A series that does not match the topic is labeled on file, not as the annual table.
Dated pages are `/days/YYYY-MM-DD/slug`. That address is the whole story. `/days/YYYY-MM-DD/slug/ISO3` is the same story opened on one country. Do not invent a second page for the country. The footer links stay: LinkedIn and the GitHub source. Pages are listed in the sitemap, with a JSON copy at `/api/topics/YYYY-MM-DD/slug`. Count requests in `page_days` by path and day. Store a country code only when the host sends one. Never store an address or a precise location.

## Data that stays

- `story_snapshots` keeps that day's ranks. A later re-rank does not remove them.
- `interest_findings` and `reports` are never deleted. Press and social are both kept.
- Nothing in the warehouse is deleted. A correction updates a cell or appends a row and names the source. The prior check stays in `series_index`.
- 2026 battle deaths stay preliminary. 2026 temperature stays empty until the source publishes it.
- Palestine has no calorie-supply row in the FAO series. It stays empty.

## Page and SEO

- The topic rail follows the selected day's findings. The featured strip may change its words. Its figures come from the warehouse.
- Paper, ink, copper. No account. Nothing about a visitor is stored.
- One canonical URL per page on the Railway host. The story without a country code is the whole story. A country address is the same story opened on that country. `/sitemap.xml` lists both. `/robots.txt` skips `/api/`.
