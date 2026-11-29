# Maintenance

One daily pass. It keeps the page, grows the warehouse by the day's topics, and does not rebuild the product.

The Grok schedule is one durable task, once a day. It expires after seven days. Recreate it when fewer than two days remain. No second job and no full reload of a series.

That task is the research pass. It reads the press and public social posts, mines one source for each topic, writes the fact checks, refreshes the warehouse index, and ships. It does not run beside another pass. The 29 November 2026 pass is already done.

## No data bias

The topic picks which subject to look at. It does not pick the result.

- A source is a statistical table with one definition for every country and year. Prefer the publisher that already backs the series: Our World in Data, UN, World Bank, FAO, WHO, UCDP.
- Add every country-year the source published. Do not drop a country, a year, or a zero because it weakens the day's story.
- Do not mix a second measure into an existing series. A news count, a ministry claim, or a wartime study stays a citation until it is the same indicator.
- If the source has no row, leave the cell empty and say so. Do not estimate a number to fill a gap.
- The left/right scale on a report is about the author, the account, and the post. It is never applied to a figure. No published rating means Unrated. Do not invent one.

## What one pass does

Historical series stay annual: one definition, every country-year the publisher released. The news cycle is daily. Priority follows that day's public interest, not the size of an old series. A daily count is not written into an annual cell.

1. Read the public record in the press and on social media. Store both. Set `interest_findings.channel` to `press` or `social`. A post can choose a topic. It cannot supply a country-year figure unless it is itself a published statistical table. Do not delete older findings.
2. The home rail lists only reports with a finding on that date. Do not pad it with a starter series. Past dates stay in `interest_findings`, `topic_context`, `story_snapshots`, and `series_index`. The slider and the calendar read those dates back.
3. For the lead topic, look for a public country-year table of that measure. Import every country-year in it, or append new years of that same table. One file per pass. Record the choice in `source_intake`: `added` or `rejected`, with the reason. A rejected source stays in the log. It is not imported. Every pass adds that row. Do not skip it.
4. If the lead is an incident and no such table exists, write `topic_context` with the sourced count and `aligned = false`. Do not copy the count into a starter series.
5. If a starter series is the same measure, write `topic_context` with `aligned = true` and name the series. Still do not replace the series with the day's headline number.
6. Refresh `series_index` for every series, not only the lead. Insert today's coverage row: year span, countries, points, and a quality note. Do not delete an older check. If nothing new was published, write that the cell was left empty.
7. Set the tab label to the topic, not to the dataset name.
8. Write `topic_trends` for each topic that day: how many recorded days it has been on the timeline, whether the label is new, and a fact check that uses the series already stored. A topic that stays on top keeps the same page. Do not delete the earlier day. Sources tied to that day lead the page. Older sources on the same report stay under “Earlier on this page.”
9. Dated pages are `/days/YYYY-MM-DD/slug`, listed in the sitemap, with a JSON copy at `/api/topics/YYYY-MM-DD/slug`. Count requests in `page_days` by path and day. Store a country code only when the host sends one. Never store an address or a precise location.

## Data that stays

- `story_snapshots` keeps that day's ranks. A later re-rank does not remove them.
- `interest_findings` and `reports` are never deleted. Press and social are both kept.
- `series_index` keeps each check of every series. Historical years and the current end of the file both stay.
- 2026 battle deaths stay preliminary. 2026 temperature stays empty until the source publishes it.
- Palestine has no calorie-supply row in the FAO series. It stays empty.

## Page and SEO

- The topic rail follows the selected day's findings. The featured strip may change its words. Its figures come from the warehouse.
- Paper, ink, copper. No account. Nothing about a visitor is stored.
- One canonical URL per page on the Railway host. `/sitemap.xml` lists the home page and every report. `/robots.txt` skips `/api/`.

## Ship

`node scripts/sync-tracker.mjs`, then push `main`. Railway applies migrations on start.
