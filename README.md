# Global Population Intelligence

A public page for the day's news, with the statistics that sit underneath it.

Each morning the page takes the subjects people are actually talking about and keeps five to ten of them. A war, a storm, an election, a voyage. The story stays in its own words. The numbers come from published country tables, such as homicide, income, temperature, battle deaths, and people recorded as refugees. A headline count is not copied into those tables. If the sources disagree, both are kept and neither is invented.

The map opens on the country in the story. A darker country on the home page means more of that day's topics name it. That shade is not a rate. Older days stay where they were, and the date slider reads them back.

## A page has two addresses

The story for a date, with no country attached:

`/days/2026-12-03/ukraine-battle-deaths`

The same story, opened on one country:

`/days/2026-12-03/ukraine-battle-deaths/UKR`

Every published table for one country:

`/countries/UKR`

The address without a country code is the whole story. Adding a country code does not create a second story. It only sets the map and the chart on that country. Choosing a country on the page updates the address.

## What a visit does not store

The app does not keep an account, a name, or a precise location. If the network sends a country, that country can be used to feature local topics. The coordinate itself is not stored.

## Where it runs

The live site is [global-population-intelligence-production.up.railway.app](https://global-population-intelligence-production.up.railway.app).

A push to `main` on [GitHub](https://github.com/meldspaces/global-population-intelligence) is the deploy. The database is the PostGIS instance already on Railway. When the server starts it applies new tables, fills a snapshot it already has, and checks that the map and the chart still match the story.

One daily pass, at 7:00 AM Eastern, is the Grok automation Population intelligence. It chooses that morning's topics, adds a source when it finds one, improves the pages, and deploys. It does not ask first. It does not invent a number. The rules are in [docs/MAINTENANCE.md](docs/MAINTENANCE.md). The picture of the pass is in [docs/DAILY_PROCESS.md](docs/DAILY_PROCESS.md).

James Durham. [LinkedIn](https://www.linkedin.com/in/thurin/).
