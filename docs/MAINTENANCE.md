# Maintenance

One daily pass. It keeps the page, grows the warehouse by the day's topics, and does not rebuild the product.

The Grok schedule expires after seven days. That is the plan limit. Recreate it when fewer than two days remain. One task, once a day. No parallel jobs and no full reload of a series.

## No data bias

The topic picks which subject to look at. It does not pick the result.

- A source is a statistical table with one definition for every country and year. Prefer the publisher that already backs the series: Our World in Data, UN, World Bank, FAO, WHO, UCDP.
- Add every country-year the source published. Do not drop a country, a year, or a zero because it weakens the day's story.
- Do not mix a second measure into an existing series. A news count, a ministry claim, or a wartime study stays a citation until it is the same indicator.
- If the source has no row, leave the cell empty and say so. Do not estimate a number to fill a gap.
- The left/right scale on a report is about the author, the account, and the post. It is never applied to a figure. No published rating means Unrated. Do not invent one.

## What one pass may add

At most one of these, and only when a top story that day justifies it:

- Append newly published years of a series already in the warehouse, from that same source.
- Or add one new country-year series, if a stable public CSV exists and the definition is written down.

Record the choice in `source_intake`: `added`, `rejected`, or `queued`, with the reason. A rejection is kept. The warehouse grows by rows, not by deleting old ones.

## Data that stays

- `story_snapshots` keeps that day's ranks. A later re-rank does not remove them.
- `interest_findings` and `reports` are never deleted.
- 2026 battle deaths stay preliminary. 2026 temperature stays empty until the source publishes it.
- Palestine has no calorie-supply row in the FAO series. It stays empty.

## Page and SEO

- Home order follows `reports.priority`. The featured strip may change its words. Its figures come from the warehouse.
- Paper, ink, copper. No account. Nothing about a visitor is stored.
- One canonical URL per page on the Railway host. `/sitemap.xml` lists the home page and every report. `/robots.txt` skips `/api/`.

## Ship

`node scripts/sync-tracker.mjs`, then push `main`. Railway applies migrations on start.
