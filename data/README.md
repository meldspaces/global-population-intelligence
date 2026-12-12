# Assistant files

Warehouse facts join on three keys. `date_key` is `Y:1930` through `Y:2026` for a year and `D:2026-11-01` onward for a day. `country_code` is ISO alpha-3, or a region such as `US-FL`. The page accepts at most five countries. `topic_slug` is the existing report slug. A new table written by this routine uses those three columns. `npm run gpi:keys` fills them from a stored date, country name, ISO code, map point, or topic slug. Rows that cannot be keyed are listed in `key_gaps`. The series view is `fact_observation`. The coverage audit is `npm run gpi:coverage`.

The page address `series` is separate from these files. Short names map to the warehouse codes: `homicide`, `calories`, `conflict`, `gdp`, `alcohol`, `temperature`, `earthquake`, `disaster`, `food`, `refugees`, `refugees-origin`, `population`, `life-expectancy`, `cannabis`, `opioids`, `cocaine`, `amphetamines`, `urban`, `fertility`, `dependency`, `median-age`, `migration`, `migrant-stock`, `maddison`. `maddison` is the Maddison Project GDP per capita series. It is not spliced onto `gdp`. `compare` adds up to four more of those names (five series in one chart). `scale=index` draws each line from 0 to 100. `scale=change` draws each line against its first year. The raw scale omits `scale`.

A topic name is two to five words. The same topic continues across days: a later story matches an existing slug (normalized key, country or entity, and keyword overlap) and does not create a second topic. The day's rail also spreads region and theme, at most two of each when another is available. Region and theme are inferred from the text and the focus country, then stored on the finding as `region` and `theme`. `first_seen` and `last_seen` are the news days on file. `history_start` is a published year when the annual series has one, such as 2014 for the Ukraine war. Country and series links for that topic are refreshed each daily pass. Choosing a topic clears the other filters, then selects that topic's countries, date span, and the series named in its articles. Regressions: `scripts/scroll-hold.test.mjs`, `scripts/header-pills.test.mjs`, `scripts/topic-select.test.mjs`, `scripts/multi-series.test.mjs`, `scripts/share-card.test.mjs`, `scripts/daily-plan.test.mjs`, and `scripts/public-copy.test.mjs`. Coverage is `npm run gpi:coverage`. Conformed keys are `npm run gpi:keys`. Share cards are `GET /api/og` with the same query as the page.

This folder is what the daily routine writes. Commit it on the `data` branch, not on `main`. The 12:00 UTC cron reads the `data` branch and stores every JSON file it finds. A later commit for 1–7 December is picked up on the next run. Nothing here redeploys the site.

`GPI_DATA_TOKEN` is optional. The repository is public, so the cron can read the branch without it. Set that variable on the Railway cron service only if the repository becomes private.

## data/interest/YYYY-MM-DD.json

```json
{
  "date": "2026-12-07",
  "signals": [
    {
      "slug": "aging-world-dependency",
      "name": "Aging world dependency",
      "posts": 40,
      "engagements": 12000,
      "score": 90,
      "terms": ["fertility"],
      "sampleUrls": ["https://x.com/reuters/status/1"]
    }
  ],
  "posts": [
    {
      "slug": "aging-world-dependency",
      "url": "https://x.com/reuters/status/1",
      "postId": "1",
      "handle": "example",
      "engagements": 12000,
      "postedAt": "2026-12-07T12:00:00Z",
      "title": "Post title"
    }
  ]
}
```

`slug` must already exist. `url` is `https`. `postId` is optional and is taken from `/status/` when omitted. `score` is 0–100. An `x.com/example` URL is rejected.

## data/briefs/YYYY-MM-DD.json

```json
{
  "date": "2026-12-07",
  "day": "What the sources reported that day.",
  "topics": [
    { "slug": "aging-world-dependency", "summary": "Fertility remains below replacement. Source: reuters.com." }
  ]
}
```

Sentences that are internal notes or loaded judgments are rejected.

## data/news/YYYY-MM-DD.json

Published articles for that day. `url` is `https`. The title is a short topic name. The summary keeps the longer headline. The cron matches the story to a continuing topic before it creates one. `create` is true only when nothing matches. The cron stores these as article links, and the link check fills the image and the source mark.

## data/cycle/YYYY-MM-DD.json

```json
{
  "date": "2026-12-07",
  "dbChanges": ["No schema change."],
  "bugfixes": ["None."],
  "uiAdjustments": ["None."],
  "sources": ["No new table."],
  "refreshed": ["Rank, bias, and sentiment."]
}
```

The cron copies this onto `run_reports` for that day. The same pass validates these files, matches continuing topics, stores region and theme, and loads outlet leaning. The assistant does not redo those steps.
