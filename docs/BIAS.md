# Coverage bias

The page measures how coverage of a topic is split across outlet leanings. It does not rate a person, a country, or a figure, and it does not take a side.

## Source

Outlet leaning comes from [Wikidata political alignment (P1387)](https://www.wikidata.org/wiki/Property:P1387). Wikidata is CC0. AllSides, Ad Fontes, and MBFC are not used.

`src/lib/gpi/outlets.json` is the snapshot. Each row has the domain, the Wikidata id when one was found, the leaning, the alignment item, the source, and the retrieval date (7 December 2026). `scripts/load-outlets.mjs` upserts that file into `dim_outlet`. An outlet that is not in the snapshot, or that has no P1387 statement, is Unrated.

## Bucket rule

Only these Wikidata alignment items are mapped. The English label is what the bucket follows.

| Item | Label | Bucket |
| --- | --- | --- |
| Q164597 | left-wing | Left |
| Q1129409 | far-left politics | Left |
| Q7272 | socialism | Left |
| Q275595 | eco-socialism | Left |
| Q737014 | centre-left | Lean left |
| Q201712 | social liberalism | Lean left |
| Q121254 | social democracy | Lean left |
| Q6587194 | centrism | Center |
| Q844072 | centre-right | Lean right |
| Q7169 | conservatism | Lean right |
| Q1043096 | liberal conservatism | Lean right |
| Q76074 | right-wing | Right |
| Q204481 | right-wing extremism | Right |

Any other statement is ignored. If the mapped statements disagree, the outlet stays Unrated. The Indian Express is stored that way: Wikidata lists both centrism and centre-left. The BBC and Reuters have no P1387 statement, so they stay Unrated.

## What is counted

For a topic, each stored article with relevance of at least 60 is one story. The domain of its URL is one outlet. Two stories from the same domain count twice in the story share and once in the outlet share.

`scripts/derive-context.mjs` writes both shares to `topic_bias_mix`. The page computes the same split from the snapshot, so the bar does not wait on a rebuild.

## Framing

A fixed emotion word list in `scripts/lexicon.mjs` counts terms in the stored headline and summary. The counts are shown as framing terms. They are not a political rating.

## Map drilldown

Clicking a country on the main map adds or removes it in the country parameter, up to five. The borders of every selected country stay highlighted. The separate United States map is gone.

Only the United States has a subnational layer. When it is selected, States draws that layer on the same map. A state click sets `region` to the state code where the state geometry exists. A country with no subnational layer has no drilldown.

Provinces and states for other countries are not in the warehouse. They will be added only when an open boundary file and a published statistic for those same units exist. That work is tracked in issue 33. Natural Earth populated places are points, which is why city drilldown stays on issue 12.
