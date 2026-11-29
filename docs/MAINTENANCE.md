# Maintenance

One daily pass. It keeps the page, the warehouse, and the record of past stories. It does not try to rebuild the product.

The Grok schedule that runs this pass lasts seven days and then expires. That is the plan limit. The pass recreates the schedule when fewer than two days remain. One task only, interval one day. One slice each time: a broken page first, otherwise the day's public record, then at most one cited data gap.

## Data

- Top stories are copied into `story_snapshots` for that date. A later re-rank does not remove the earlier copy.
- `interest_findings` and `reports` are never deleted.
- A missing country-year is filled only when the same source has published that row. The new row is appended. Older rows stay.
- If the source has no row, write `series_gaps` with status `open` and leave the cell empty. Do not borrow a different measure and call it the series. Palestine has no calorie-supply row. A blockade availability study is not that row.
- 2026 battle deaths stay preliminary. 2026 temperature stays empty until the source publishes it.

## Page

- Home order follows `reports.priority`.
- The featured strip may change its words. Its figures come from the warehouse.
- Paper, ink, copper. No account. No data about a visitor.

## SEO

- One canonical URL per page, on the Railway host.
- Each report has its own title, description, and article markup.
- `/sitemap.xml` lists the home page and every report. `/robots.txt` points at it and skips `/api/`.
- Do not invent social cards, ratings, or statistics for a crawler.

## Ship

`node scripts/sync-tracker.mjs`, then push `main`. Railway applies the migrations on start.
