# Global Population Intelligence

One public page for the day's news, with the published statistics underneath it.

<img src="docs/screenshots/desktop-home.png" alt="Home on a desktop, with the glass header, map, and dataset ribbon" width="720">

The address is the whole app. Filters, the map, the topic, and the chart write `country`, `region`, `date`, `topic`, `series`, `compare`, `scale`, `chart`, `sort`, and `q` into that address. A series uses a short name, such as `series=conflict`. `compare` adds up to four more series. `scale=index` or `scale=change` puts mixed units on one chart. A year such as `1975` is annual. A day from 1 November 2026 is a news day. Country codes are ISO 3166-1 alpha-3, up to five. A US state is `region=US-FL`. Clicking the United States on the map opens the states.

<img src="docs/screenshots/desktop-topic-chart.png" alt="Ukraine war, with conflict and refugee series on one indexed chart" width="720">

<img src="docs/screenshots/mobile-home.png" alt="The same home page on an iPhone 14" width="280">

<img src="docs/screenshots/share-card-og.png" alt="Share card drawn from the live chart for that address" width="720">

## How a visit is assembled

```mermaid
flowchart LR
  visitor[Visitor] --> page[One page]
  page --> params[URL parameters]
  params --> queries[Warehouse queries]
  queries --> page
  cron[Daily scripts] --> warehouse[(Postgres and PostGIS)]
  assistant[Assistant judgment] --> interest[Interest file]
  interest --> cron
  queries --> warehouse
```

The assistant searches the press and X, matches stories to existing slugs, and writes an interest file. Scripts then store signals, posts, and news, rank topics, mix published bias, score sentiment with a fixed word list, and cache citation metadata. The page only reads those rows.

Choosing a topic clears countries, date, series, chart, compare, region, and search, then selects that topic's countries (up to five), its date span, and the series named in its stored articles. A continuing topic keeps its history, such as 2014 for the Ukraine war. The day's rail spreads regions and themes: at most two from the same region and two from the same theme when another is available. Region and theme are stored on each finding when the story is matched, and the rail reads those fields.

## Warehouse

```mermaid
erDiagram
  dim_date ||--o{ fact_observation : "year or day"
  dim_country ||--o{ fact_observation : "iso3 or US-FL"
  dim_topic ||--o{ topic_date : "slug"
  dim_topic ||--o{ topic_country : "mentions"
  dim_country ||--o{ topic_country : "iso3"
  dim_date ||--o{ topic_date : "day"
  dim_topic ||--o{ interest_findings : "slug"
  dim_topic ||--o{ topic_interest : "rank"
  dim_topic ||--o{ report_links : "posts"
  dim_country ||--o{ dim_country : "parent USA"
```

`dim_date` has one row for each year from 1930 through 2026 (`grain = year`, key `Y:1975`) and one row for each day from 1 November 2026 through 31 December 2026 (`grain = day`, key `D:2026-12-11`). A day row also carries its year, so a daily fact can roll up to the annual row. `dim_country.code` is an ISO alpha-3 or a region code such as `US-FL`, whose parent is `USA`. PostGIS geometry sits on that row when the database has PostGIS. `dim_topic.slug` is the stable topic id. `topic_country` and `topic_date` are the bridges. `fact_observation` is the series view: series, iso3, region, grain, year, day, value, unit, source, and flag (`published` or `estimate`). `npm run gpi:keys` fills a missing key from a date, a country name or ISO code, a map point, or a topic slug already on the row. Anything that would require a guess is listed in `key_gaps` instead.

`observations` holds the country-year facts. `reports` and `interest_findings` hold the reading. Rank, bias, and sentiment are derived tables. Nothing in those tables is deleted by a later pass. A repeated finding is merged onto the canonical row and the extra row is kept in `archive`. A series-level gap with a blank country stays unkeyed. A page-view header in alpha-2 is not stored as an alpha-3 key.

Public-interest rank, stored by the daily pass:

`100 * (0.50 * interest + 0.30 * coverage + 0.20 * recency)`

Interest is the X signal score. Coverage is the log of cited links. Recency fades over 14 days. The formula is in `scripts/rank-formula.mjs`.

## What the page shows

Each morning the page takes the subjects people are actually talking about and keeps five to ten of them, spread across regions and themes. A war, a migration, a population shift. The story stays in its own words. The numbers come from published country tables: homicide, income, temperature, battle deaths, refugees, population, life expectancy, migrant stock, and the other series on the ribbon. A headline count is not copied into those tables. If the sources disagree, both are kept and neither is invented.

One map follows the address. On the rollup a darker country means more of that day's topics, weighted by the same public-interest score as the topic rank. Clicking a country toggles it, up to five. Clicking the United States opens the states. The chart can hold five series. Mixed units use an index from 0 to 100, or change from the first year, and the raw scale stays available. The header pills share one height. The page stays where you scrolled.

Coverage bias is the split of that topic's stories and outlets. The leaning is Wikidata P1387 and P1142, both CC0, retrieved and stored with the date. A missing or conflicting statement stays Unrated. The bar shows the rated share and the unrated share. The method is [docs/BIAS.md](docs/BIAS.md). The page does not take a side.

The morning cron does the mechanical work: ingest, outlet leaning, topic matching, spread, coverage, keys, and the regression tests. The assistant writes the day's sources and makes a code change only when a check names a gap. The split is in [docs/DAILY_ROUTINE.md](docs/DAILY_ROUTINE.md).

Share copies the address. The page head sets `og:title`, `og:description`, `og:image`, `og:url`, and the Twitter card from that address. `GET /api/og` with the same query returns a PNG of the chart, the title, the written date, and a short sourced sentence.

## A page has two addresses

One page. The address carries the country, the date, and the topic.

A news day, with two countries and three extra series:

`/?country=UKR,RUS&date=2026-12-11&topic=ukraine-war&series=conflict&compare=refugees,population,gdp&scale=index`

A statistical year, from 1930 through 2026:

`/?country=UKR&date=1975&topic=ukraine-war&series=conflict`

`ukraine-battle-deaths` redirects to `ukraine-war`. News days are daily from 1 November 2026. A full date before that collapses to its year. Older paths such as `/days/2026-12-11/ukraine-war/UKR` redirect to the query address. At most five countries. A state uses `region=US-FL` and also selects the United States. Back and forward restore the address.

## What a visit does not store

The app does not keep an account, a name, or a precise location. If the network sends a country, that country can be used to feature local topics. The coordinate itself is not stored.

## Where it runs

The live site is [global-population-intelligence-production.up.railway.app](https://global-population-intelligence-production.up.railway.app).

A push to `main` on [GitHub](https://github.com/meldspaces/global-population-intelligence) is the deploy. Railway builds the Dockerfile and starts `npm start`. The database is the PostGIS instance already on Railway. When the server starts it applies new tables, fills a snapshot it already has, and checks that the map and the chart still match the story. `DATABASE_URL` is the only required runtime variable. It is set on the Railway web service from the PostGIS plugin. Schema changes and the volume snapshot are recorded in [docs/WAREHOUSE.md](docs/WAREHOUSE.md).

## Daily pass

`npm run gpi:daily` is the mechanical pass (`scripts/daily-pipeline.mjs`). It reads interest, news, briefs, and cycle files from the `data` branch, stores posts and articles, selects the day's topics, copies missing snapshots, validates the warehouse, refreshes the rollups, audits coverage, backfills published sources, and writes conformed keys. It does not search the news and it does not invent a number. A second run the same day writes the same note and inserts nothing that is already stored.

Railway cron service `gpi-daily` runs that command at 12:00 UTC. The config for that service is [deploy/railway-cron.toml](deploy/railway-cron.toml). Its `DATABASE_URL` is `${{PostGIS.DATABASE_PRIVATE_URL}}`. The public web service stays always on. A cron schedule on the web service would take the site down.

The research half is an assistant routine at 07:15 America/New_York. The prompt is in [docs/DAILY_ROUTINE.md](docs/DAILY_ROUTINE.md). The rules for sources and pages are in [docs/MAINTENANCE.md](docs/MAINTENANCE.md). The picture of the pass is in [docs/DAILY_PROCESS.md](docs/DAILY_PROCESS.md). Interest files are committed on the `data` branch, described in [data/README.md](data/README.md). A commit there does not redeploy the site.

## Run it locally

```text
npm install
npm run dev
```

`npm test` runs the unit checks, including scroll hold, header pills, topic selection, multi-series charts, share cards, and the daily spread. `npm run typecheck` and `npm run build` are the ship gate. `npm run gpi:smoke` checks the live site after a deploy. Without `DATABASE_URL`, the app uses an embedded database and applies the same SQL files. The daily command then checks the shipped file and writes nothing.

## Known issues

- Railway cron is UTC, so 12:00 UTC is 07:00 Eastern in winter and 08:00 Eastern during daylight saving. The assistant routine stays at 07:15 America/New_York and starts the pipeline when today's note is missing.
- Stimulant and benzodiazepine prevalence, and city drilldown, stay empty until a published country-year or city table exists.
- 2026 battle deaths stay preliminary. 2026 temperature stays empty until the source publishes it.
- Migrant stock is published for 1990, 1995, 2000, 2005, 2010, 2015, 2020, and 2024. Years between those points, and after 2024, stay empty.
- A custom domain is not set. The public host is the Railway URL above.

James Durham. [LinkedIn](https://www.linkedin.com/in/thurin/).

