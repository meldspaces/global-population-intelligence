# Global Population Intelligence

A public page for the day's news, with the statistics that sit underneath it.

![Atlas](docs/images/atlas.png)

The page is one address. Filters, the map, the topic pills, and the chart write `country`, `region`, `date`, `topic`, `series`, `chart`, `sort`, and `q` into that address. A series uses a short name, such as `series=homicide` or `series=calories`. A year such as `1975` is annual. A day from 1 November 2026 is a news day. Country codes are ISO 3166-1 alpha-3, up to five, comma-separated, chosen in Filter timeline. A US state is `region=US-FL`. Clicking the United States on the map opens the states.

![Countries](docs/images/countries.png)

![Topic](docs/images/topic.png)

![Florida](docs/images/florida.png)

![Phone](docs/images/mobile.png)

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

The assistant searches the press and X, matches stories to existing slugs, and writes an interest file. Scripts then store signals, rank topics, mix published bias, score sentiment with a fixed word list, and cache citation metadata. The page only reads those rows.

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

`dim_date` has one row for each year from 1930 through 2026 (`grain = year`, key `Y:1975`) and one row for each day from 1 November 2026 through 31 December 2026 (`grain = day`, key `D:2026-12-07`). A day row also carries its year, so a daily fact can roll up to the annual row. `dim_country.code` is an ISO alpha-3 or a region code such as `US-FL`, whose parent is `USA`. PostGIS geometry sits on that row when the database has PostGIS. `dim_topic.slug` is the stable topic id. `topic_country` and `topic_date` are the bridges. `fact_observation` is the series view: series, iso3, region, grain, year, day, value, unit, source, and flag (`published` or `estimate`). `npm run gpi:keys` fills a missing key from a date, a country name or ISO code, a map point, or a topic slug already on the row. Anything that would require a guess is listed in `key_gaps` instead.

`observations` holds the country-year facts. `reports` and `interest_findings` hold the reading. Rank, bias, and sentiment are derived tables. Nothing in those tables is deleted by a later pass. A repeated finding is merged onto the canonical row and the extra row is kept in `archive`. A series-level gap with a blank country stays unkeyed. A page-view header in alpha-2 is not stored as an alpha-3 key.

Public-interest rank, stored by the daily pass:

`100 * (0.50 * interest + 0.30 * coverage + 0.20 * recency)`

Interest is the X signal score. Coverage is the log of cited links. Recency fades over 14 days. The formula is in `scripts/rank-formula.mjs`.

## What the page shows

Each morning the page takes the subjects people are actually talking about and keeps five to ten of them. A war, a storm, an election, a voyage. The story stays in its own words. The numbers come from published country tables, such as homicide, income, temperature, battle deaths, and people recorded as refugees. A headline count is not copied into those tables. If the sources disagree, both are kept and neither is invented.

![Map](docs/images/map.png)

One map follows the address and spans the page. On the rollup a darker country means more of that day's topics, weighted by the same public-interest score as the topic rank. Hover or tap a country to see those topics. Clicking a country filters the page. Clicking the United States opens the states. The sentence under the title is stored for that day and that topic. The date slider scrubs the map, the charts, the topic pills, and that sentence. Years from 1930 through 2026 are annual. From November 2026 each mark is one news day. The page stays where you scrolled when a pill or a link changes the address.

## A page has two addresses

One page. The address carries the country, the date, and the topic. Country codes are ISO 3166-1 alpha-3 (`USA`). An alpha-2 code is accepted and rewritten (`US` becomes `USA`).

A news day, opened on one country:

`/?country=UKR&date=2026-12-03&topic=ukraine-battle-deaths`

A statistical year, from 1930 through 2026:

`/?country=UKR&date=1975&topic=ukraine-battle-deaths`

News days are daily from 1 November 2026. A full date before that collapses to its year. Older paths such as `/days/2026-12-03/ukraine-battle-deaths/UKR` redirect to the query address. The same topic keeps its slug. Country, region, date, topic, series, chart, sort, and search combine, and each one is a removable pill under the summary. At most five countries. A state uses `region=US-FL` and also selects the United States. A topic that is not on that day is dropped. Back and forward restore the address.

The address without a country code is the whole story. Adding a country code does not create a second story. It only sets the map and the chart on that country. Choosing a country on the page updates the address.

## What a visit does not store

The app does not keep an account, a name, or a precise location. If the network sends a country, that country can be used to feature local topics. The coordinate itself is not stored.

## Where it runs

The live site is [global-population-intelligence-production.up.railway.app](https://global-population-intelligence-production.up.railway.app).

A push to `main` on [GitHub](https://github.com/meldspaces/global-population-intelligence) is the deploy. Railway builds the Dockerfile and starts `npm start`. The database is the PostGIS instance already on Railway. When the server starts it applies new tables, fills a snapshot it already has, and checks that the map and the chart still match the story. `DATABASE_URL` is the only required runtime variable. It is set on the Railway web service from the PostGIS plugin. Schema changes and the volume snapshot are recorded in [docs/WAREHOUSE.md](docs/WAREHOUSE.md).

The home page is one rollup for the selected day: the topics, the countries they name, which of those topics sit on a published table, and the tables on file. Older days stay on the slider.

## Daily pass

`npm run gpi:daily` is the mechanical pass (`scripts/daily-pipeline.mjs`). It selects the topics already stored for the America/New_York date, copies missing snapshots, validates the warehouse, refreshes the rollups, and writes `run_reports.pipeline_note`. It does not search the news and it does not invent a number. A second run the same day writes the same note and inserts nothing that is already stored.

Railway cron service `gpi-daily` runs that command at 12:00 UTC. The config for that service is [deploy/railway-cron.toml](deploy/railway-cron.toml). Its `DATABASE_URL` is `${{PostGIS.DATABASE_PRIVATE_URL}}`. The PostGIS plugin does not publish a variable named `DATABASE_URL`, and an empty reference makes the pass skip the warehouse. The public web service stays always on. A cron schedule on the web service would take the site down.

The research half is an assistant routine at 07:15 America/New_York. The prompt is in [docs/DAILY_ROUTINE.md](docs/DAILY_ROUTINE.md). The rules for sources and pages are in [docs/MAINTENANCE.md](docs/MAINTENANCE.md). The picture of the pass is in [docs/DAILY_PROCESS.md](docs/DAILY_PROCESS.md).

## Run it locally

```text
npm install
npm run dev
```

`npm test` runs the unit checks. `npm run typecheck` and `npm run build` are the ship gate. `npm run gpi:smoke` checks the live site after a deploy. Without `DATABASE_URL`, the app uses an embedded database and applies the same SQL files. The daily command then checks the shipped file and writes nothing.

## Known issues

- Railway cron is UTC, so 12:00 UTC is 07:00 Eastern in winter and 08:00 Eastern during daylight saving. The assistant routine stays at 07:15 America/New_York and starts the pipeline when today's note is missing.
- Stimulant and benzodiazepine prevalence, and city drilldown, stay empty until a published country-year or city table exists.
- 2026 battle deaths stay preliminary. 2026 temperature stays empty until the source publishes it.
- A custom domain is not set. The public host is the Railway URL above.

James Durham. [LinkedIn](https://www.linkedin.com/in/thurin/).
