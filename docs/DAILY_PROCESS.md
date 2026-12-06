# Daily process

One automation, **Population intelligence**, runs at 07:00 America/New_York. It is the only job that changes the app. The site stays on the Railway host until a domain is provided.

![Daily process](daily-process.svg)

## Steps

- If a day after 5 December 2026 was missed, record that day before the new one. Days already recorded are not repeated.
- Search that day's press, national and local outlets, and public posts on X. Record 5 to 10 topics. Store the country, and a city only when the source names it. A post is stored with the day it was published. It does not become a country-year figure.
- The home map shades countries by how many topics that day name them. The shade follows the date slider. A past day's counts stay on that date. The analysis on a page is labeled with that date. Annual chart figures stay labeled with their year.
- For each topic, search published country-year tables that share the story. Score them.
- Assign the same measure as the annual table. Assign at most two related but different measures as the overlay. Reject a table that does not share the subject.
- Backfill only missing country-years, including a newer year or a country the file has. Leave a skipped cell empty. Do not replace a cell that already matches. Correct a wrong cell and name it.
- Refresh `country_trends` for every series that gained a row. Close one open gap, or record it as still empty. Do not estimate.
- Enrich the page: analysis, fact check, the article or post, and an older page on the same subject when the new source changes it. Do not delete an older day.
- Run the typecheck and the warehouse test. Fix a broken route, an empty day, a count in the wrong series, or a deleted row. Do not deploy a failing check.
- Push `main`. That push is the Railway deploy. When health returns ok, run `npm run gpi:smoke`. If it fails, fix the cause and push once more.
- Write the Daily runs row: sources, assignments, backfill, pages, the smoke result, and the gaps still open.

Nothing in the warehouse is deleted. A headline count is not written into a table unless it is the same measure. Coordinates are not stored.
