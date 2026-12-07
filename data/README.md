# Assistant files

The page address `series` is separate from these files. Short names map to the warehouse codes: `homicide`, `calories`, `conflict`, `gdp`, `alcohol`, `temperature`, `earthquake`, `disaster`, `food`, `refugees`, `refugees-origin`, `population`, `life-expectancy`.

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
      "sampleUrls": ["https://x.com/example/status/1"]
    }
  ],
  "posts": [
    {
      "slug": "aging-world-dependency",
      "url": "https://x.com/example/status/1",
      "postId": "1",
      "handle": "example",
      "engagements": 12000,
      "postedAt": "2026-12-07T12:00:00Z",
      "title": "Post title"
    }
  ]
}
```

`slug` must already exist. `url` is `https`. `postId` is optional and is taken from `/status/` when omitted. `score` is 0–100.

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

The cron copies this onto `run_reports` for that day.
