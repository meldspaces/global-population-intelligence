# Maintenance

One daily pass. It keeps the page, grows the warehouse by the day's topics, and does not rebuild the product.

The Grok schedule is one durable task, once a day. It expires after seven days. Recreate it when fewer than two days remain. No second job and no full reload of a series.

That task is the research pass. It reads the press and public social posts, mines one source for each topic, writes the fact checks, refreshes the warehouse index, and ships. It does not run beside another pass. The days 25 November through 5 December 2026 are already recorded. Disaster deaths, earthquake deaths, and moderate-or-severe food insecurity are already in the warehouse. Do not import those files again, and do not repeat those days.

## Continuity

The pass is daily, and it is global. If a day was missed, record that day before touching the new one. Do not skip ahead.

After the topics are chosen, vet one country-year source for the lead topic and update any series already on file that is the same measure, but only where a cell is missing or wrong. A new series is added for every country and year the publisher released, including zeros. `country_trends` is refreshed for every country in that series, not only the country in the headline. A country the file skips stays empty.

The home page filters by country and by recorded day. The country field is the geo filter. The slider is the timelapse. Both read stored rows. Neither invents a topic for a country that has none.

Each pass stores the places a source names. A country row is written first. A city, region, or site is added under that country only when the source names it. Older place rows stay, so a topic gathers cities over time. A city without a statistical table stays a citation. Do not invent a city rate, and do not draw a city boundary that is not in a boundary file. One older topic that already has a country but no city gets a new stored source when that day's record names a city. That is how quality improves for topics that are no longer on the rail.

## No data bias

The topic picks which subject to look at. It does not pick the result.

- A source is a statistical table with one definition for every country and year. Prefer the publisher that already backs the series: Our World in Data, UN, World Bank, FAO, WHO, UCDP.
- Add every country-year the source published. Do not drop a country, a year, or a zero because it weakens the day's story.
- Do not mix a second measure into an existing series. A news count, a ministry claim, or a wartime study stays a citation until it is the same indicator.
- If the source has no row, leave the cell empty and say so. Do not estimate a number to fill a gap.
- The left/right scale on a report is about the author, the account, and the post. It is never applied to a figure. No published rating means Unrated. Do not invent one.

## Ship

The Grok task is the only daily trigger. It is one durable task in this account. If it is missing, create it. Do not add a second one.

The pass is not finished until `main` is pushed. Railway deploys from that push, runs migrations at start, and serves the new day. There is no other host.

The warehouse must grow on that push. Growth is a new country-year series, or new years appended to a series already stored. A rejected headline is not growth. If the lead topic has no table, record the rejection and take the next topic that has one. Do not import a file already stored.

Then close one open gap. Read `series_gaps` and the cells a source skipped. Search for a published table that fills one of them. If it is the same measure, append or correct. If none is published, write the gap again as still empty. Do not estimate it. A gap can stay open for many days. It is not deleted.

Write one `run_reports` row for the day. It names the sources added, the changes, the bug fixes, and the gaps still open. The home page shows that row. A day with nothing to fix still says so.

A viewer can be placed by the country the network sends, or by a location they choose. Keep the country only. Do not store coordinates, an address, or a precise point. Feature topics for that country and keep the global rail. The analysis stays in English. Show the country name in the viewer's language as well. Do not invent a translation of a figure.

Then open the home page and one topic page at 428 pixels wide. If the rail, the country field, the chart, the map, or a place note overflows, fix that scale in the same commit. Do not change the theme.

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
9. Dated pages are `/days/YYYY-MM-DD/slug`, listed in the sitemap, with a JSON copy at `/api/topics/YYYY-MM-DD/slug`. Count requests in `page_days` by path and day. Store a country code only when the host sends one. Never store an address or a precise location.

## Data that stays

- `story_snapshots` keeps that day's ranks. A later re-rank does not remove them.
- `interest_findings` and `reports` are never deleted. Press and social are both kept.
- Nothing in the warehouse is deleted. A correction updates a cell or appends a row and names the source. The prior check stays in `series_index`.
- 2026 battle deaths stay preliminary. 2026 temperature stays empty until the source publishes it.
- Palestine has no calorie-supply row in the FAO series. It stays empty.

## Page and SEO

- The topic rail follows the selected day's findings. The featured strip may change its words. Its figures come from the warehouse.
- Paper, ink, copper. No account. Nothing about a visitor is stored.
- One canonical URL per page on the Railway host. `/sitemap.xml` lists the home page and every report. `/robots.txt` skips `/api/`.

## Ship

`node scripts/sync-tracker.mjs`, then push `main`. Railway applies migrations on start.
