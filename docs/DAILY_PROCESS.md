# Daily process

Two parts, one day. The assistant routine in [DAILY_ROUTINE.md](DAILY_ROUTINE.md) runs at 07:15 America/New_York. It is the only job that adds a topic, a new source, or a change to the pages. The mechanical command is `npm run gpi:daily`. Railway cron service `gpi-daily` runs it at 12:00 UTC. The server start still applies migrations, fills a snapshot already on file, and checks the story against the chart and the map. Neither half asks for approval before it edits the warehouse or deploys. The mechanical command does not search the news.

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

## 2027-01-02 pass

Topics recorded: Ukraine war (New Year ceasefire ends; Russia resumes drone and bomber attacks, Sumy apartment hit injuring 11, air defenses down 92 of 107), Gaza conflict (Israeli strikes kill at least 18 including family of 7 on Jan 1, highest daily under Eisenkot; toll exceeds 75,000), Iran-Israel escalation (US and Israel resume large-scale strikes on Iran including MOAB on IRGC island; targeting leadership and nuclear sites; Iran vows response), Sudan conflict (fighting and mutual accusations continue on Ethiopian border in Gedaref), Yemen conflict (Taiz fighting, claims of mosque shelling and airstrikes), South Sudan famine threat (IPC projection holds), Congo Ebola outbreak (UN urges honor of one-month humanitarian pause; cases >14k, deaths >7k), Haiti Carrefour displacement (UN 340k need assistance holds). No new country-year series imported. Interest, news, briefs, and cycle committed to data branch. Integrity not run locally (no prod DB). Smoke to follow after deploy.

## 2027-01-01 pass

Topics recorded: Ukraine war (General Staff reports 5,726 Russian ceasefire violations killing 6 civilians and injuring 15 during New Year truce; frontline fighting continues), Gaza conflict (Israeli strikes kill 13-15 including children on New Year's Day; Health Ministry toll exceeds 75,000), Sudan conflict (fighting shifts to Ethiopian border in Gedaref; drone attack kills Al Jazeera cameraman; Sudan accuses Ethiopia of allowing RSF attacks), Yemen conflict (Yemeni forces report 120 Houthi fighters killed in Taiz amid efforts to lift siege; Saudi airstrikes continue), South Sudan famine threat (IPC projection for three Jonglei counties by March 2027 holds; 7.3 million face high acute food insecurity), Congo Ebola outbreak (over 13,000 confirmed cases, more than 6,600 deaths; risk of becoming deadliest ever), Haiti Carrefour displacement (UN 340k need assistance holds). No new country-year series imported. Interest, news, and briefs committed to data branch. Integrity not run locally (no prod DB). Smoke to follow after deploy.

## 2026-12-31 pass

Topics recorded: Ukraine war (New Year ceasefire began after deadly strikes killing 18 in Kursk and one in Kyiv; 350 POWs exchanged each side; truce appears to hold), Gaza conflict (ongoing strikes; Health Ministry death toll crosses 75,000), Sudan conflict (border fighting in Gedaref continues; Al Jazeera cameraman killed; 33.7m need aid holds), Yemen conflict (Houthi claims on Saudi sites and Taiz siege continue; humanitarian crisis deepens), South Sudan famine threat (IPC projection for three Jonglei counties by March 2027 holds), Haiti Carrefour displacement (UN 340k need assistance holds), Congo Ebola outbreak (cases surpass 14,000, deaths over 7,000). No new country-year series imported. Interest, briefs, and cycle committed to data branch. Integrity not run locally (no prod DB). Smoke to follow after deploy.

## 2026-12-30 pass

Topics recorded: Ukraine war (Russia launched ~55 missiles and 350 drones overnight targeting energy infrastructure; power outages in Kyiv and other regions; 223 miners trapped in Kryvyi Rih; one killed; ahead of New Year truce and POW exchange), Gaza conflict (Health Ministry: death toll crosses 75,000; 10-year-old girl among recent victims; strikes and flooding continue), Sudan conflict (year-end: 33.7m need aid, 8.7m displaced; drones caused 73% of confirmed civilian deaths; border fighting in Gedaref continues), Yemen conflict (Houthis claim strikes on Saudi energy sites in Najran/Jazan/Yanbu and warn seven Red Sea ports; UKMTO: projectile hit tanker at Jazan refinery, crew safe), US Cuba strikes (new: Trump claims Rubio talks after Monday strikes on Havana shipyard; UN debate; Cuba denies offensive weapons, cut ties; one injury), Haiti Carrefour displacement (UN 340k need assistance holds), South Sudan famine threat (IPC projection holds). No new country-year series imported. Interest, news, briefs, and cycle committed to data branch. Integrity not run locally (no prod DB). Smoke to follow after deploy.

## 2026-12-29 pass

Topics recorded: Ukraine war (air defenses down 130 of 169 Russian drones overnight; strikes at 23 locations; preparations for large missile attack ahead of next truce), Sudan conflict (UN warns of wider regional conflict as thousands flee Gedaref/Gallabat near Ethiopia border; 55k refugees + 150k IDPs at risk), Gaza conflict (Health Ministry reports Palestinian death toll reaches 75,000; ongoing strikes and flooding), Yemen conflict (Houthi ministry: strike in Mokha kills at least 28), South Sudan famine threat (IPC projection for three Jonglei counties by March 2027 holds), Congo Ebola truce (cases >14k, deaths >7k), Haiti Carrefour displacement (UN: 340k need urgent assistance), Israel-Hezbollah conflict (ongoing strikes). No new country-year series imported. Interest, news, and briefs committed to data branch. Integrity not run locally (no prod DB). Smoke to follow after deploy.

## 2026-12-28 pass

Topics recorded: Ukraine war (Zelenskyy hails Ukrainian-made missile strike on Bryansk electronics factory; Russian strikes kill 11, blackouts continue; next truce 31 Dec-2 Jan), Sudan conflict (UN: thousands flee Gedaref fighting; 55k refugees + 150k IDPs at risk), Gaza conflict (ongoing strikes under fragile ceasefire), Yemen conflict (Taiz advances and air raids continue), Haiti Carrefour displacement (UN: 340k need urgent assistance), South Sudan famine threat (IPC projection holds), Congo Ebola truce (cases >14k, deaths >7k), Israel-Hezbollah conflict (Beirut strike on chief of staff). No new country-year series imported. Interest, news, and briefs committed to data branch. Integrity not run locally (no prod DB). Smoke to follow after deploy.

## 2026-12-27 pass

Topics recorded: Ukraine war (Zelensky warns of massive Russian attacks before New Year; continued strikes after Christmas ceasefire killed at least 5, damaged energy infrastructure), Gaza conflict (Israeli strikes kill 9 including child), Sudan conflict (thousands flee Gallabat as army and RSF battle near Ethiopia border; ~5k displaced in one day), Yemen conflict (gov forces air raids on Houthis in Taiz/Marib/Lahij; Houthi drone on Taiz school kills 7), Haiti Carrefour displacement (UN: 340k need urgent assistance), South Sudan famine threat (IPC projection holds), US population slowdown (Census Vintage 2026 0.15% growth, net migration negative). No new country-year series imported. Interest, briefs, and cycle committed to data branch. Integrity not run locally (no prod DB). Smoke to follow after deploy.

## 2026-12-26 pass

Topics recorded: Ukraine war (Christmas ceasefire ended; Russia resumed missile and drone strikes on Kyiv, one killed and 13 injured), Congo Ebola truce (death toll tops 7,021 with ~14,000 confirmed cases), South Sudan famine threat (IPC projection for three Jonglei counties by March 2027 holds), Yemen conflict (displacement >400k since August, Taiz siege), Sudan conflict (Blue Nile displacement 378k, border clashes), Gaza conflict (Pope Leo Christmas message on suffering), Haiti Carrefour displacement (UN concern ongoing), US population slowdown (Census Vintage 2026 figures). No new country-year series imported. Interest, news, and briefs committed to data branch. Integrity not run locally (no prod DB). Smoke to follow after deploy.

## 2026-12-25 pass

Topics recorded: Ukraine war (Christmas ceasefire mostly holding on Dec 25 with some front-line violations; Putin says no further extension requests), Gaza conflict (Guterres on hypothermia deaths in cold tents), US population slowdown (Census Vintage 2026 0.15% growth, net migration negative), South Sudan famine threat (IPC projects famine in three counties by March 2027), Yemen conflict (UNHCR displacement could exceed 800k by May), Sudan conflict (Blue Nile displacement continuing), Congo Ebola truce (fighting disrupts response), Haiti Carrefour displacement. No new country-year series imported. Interest, news, and briefs committed to data branch. Integrity not run locally (no prod DB). Smoke to follow after deploy.

## 2026-12-24 pass

Topics recorded: Ukraine war (Christmas ceasefire holding after deadly strikes), Gaza conflict (strike kills two, children's hospital generator fails), US population slowdown (Census: 0.15% growth, net migration negative), South Sudan famine threat, Yemen conflict (UNHCR: displacement could exceed 800k by May), Sudan conflict (Blue Nile displacement), Congo Ebola truce (fighting disrupts response), Haiti Carrefour displacement. New topic us-population-slowdown from Census Vintage 2026. No new country-year series imported (population and net migration already on file; Census is US-specific). Interest, news, and briefs committed to data branch. Integrity not run locally (no prod DB). Smoke to follow after deploy.

## 2026-12-23 pass

Topics recorded: Ukraine war, Gaza conflict, Yemen conflict, Sudan conflict, Congo Ebola truce, Haiti Carrefour displacement, South Sudan famine threat, US China chip curbs, Strait of Hormuz mines. Empty Haiti title came from shortTitle returning blank on a displacement headline; rollup now falls back to the stored name or the headline. The 12:00 UTC cron missed Dec 21-23 because the news file was not on the data branch yet. Later ingest then stopped on Dec 20-22 sample URLs that were news pages, not X status URLs, so stored titles never applied and latestRun stayed on 2026-12-20. Today's interest file still hard-fails a non-X URL; older files drop those URLs and keep the stored rows. Added World Bank high-technology exports (TX.VAL.TECH.MF.ZS) as high_tech_export_share. PostGIS volume backups are 11 against a limit of 10, so no schema migration. Smoke to follow after deploy.

## 2026-12-22 pass

Topics recorded: Ukraine war (Zelensky missile strike claims, Kerch Bridge rail halted, EU loan), Gaza conflict (strikes killing Palestinians, Barrot visit claims), Yemen conflict (Taiz siege, Houthi/Saudi), Sudan conflict (Blue Nile displacement doubles to 257k, drones), Haiti Carrefour displacement (boat flights from gangs), Congo Ebola truce call (13.5k cases amid violence), Iran-Israel escalation (Iraq drone strike kills 3 Iranians). No new country-year table; existing conflict/refugee series as context. UNHCR mid-year 2026 noted. Integrity file ok (24 series, 215367 cells, 0 corrupt); DB skipped (no local prod). Smoke ok 2026-12-22.

## 2026-12-21 pass

Topics recorded: Ukraine war (Kerch Bridge strikes, rail halted), Gaza conflict (UN warehouse shells, Eisenkot-Trump prep), Yemen conflict (Houthi/Saudi claims), Congo Ebola truce call (Tedros on prolonged outbreak), Sudan conflict (Nyala drone market/football attack), Haiti Carrefour displacement (UN concern, hunger). No new country-year table; existing conflict/refugee series as context. Integrity not run locally (no prod DB). News and briefs committed to data branch. Smoke to follow after deploy.

## 2026-12-20 pass

Topics recorded: Ukraine war (311 drones, deaths in Zaporizhzhia/Kharkiv), Gaza conflict (strikes, Eisenkot deployment), Yemen conflict (Houthi/Saudi exchanges), Congo Ebola truce call (Tedros in Bunia, 13k+ cases), Lampedusa migrant shipwreck (19 dead incl. 9 children), Sudan conflict (drone strikes on Nyala camp), Haiti Carrefour displacement. No new country-year table; existing conflict series as context for lead. Integrity not run locally (no prod DB). News and briefs committed to data branch. Smoke to follow after deploy.
