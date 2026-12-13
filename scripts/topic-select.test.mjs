import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { selectTopicContext } from "./topic-select.mjs";
import { seriesFromSources } from "./topic-series.mjs";

test("article text picks the named dataset ahead of the static migration fallback", () => {
  const fromArticle = seriesFromSources([
    {
      title: "World Migration Report",
      summary: "The international migrant stock reached 304 million people in mid-2024.",
    },
  ]);
  assert.equal(fromArticle[0], "migrant_stock_share");
  assert.notEqual(fromArticle[0], "net_migration");
});

test("a new topic clears the previous filters and selects its own context", () => {
  const prior = {
    country: "FRA,DEU",
    date: "2020",
    series: "homicide_rate_per_100k",
    chart: "scatter",
    compare: "gdp_per_capita",
    region: "US-FL",
    q: "paris",
    log: "1",
    sort: "interest",
  };
  const next = selectTopicContext({
    slug: "us-population-shrink-update",
    countries: ["USA", "MEX", "CAN", "GBR", "FRA", "DEU"],
    focusIso: "USA",
    days: ["2026-12-06", "2026-12-08", "2026-12-11"],
    historyStart: null,
    summary: prior.q,
    sources: [
      {
        title: "US population decline",
        summary: "Brookings projects negative net migration large enough to shrink the population. Fertility remains low.",
      },
    ],
  });
  assert.equal(next.topic, "us-population-shrink-update");
  assert.equal(next.country, "USA,MEX,CAN,GBR,FRA");
  assert.equal(next.date, "2026-12-11");
  assert.equal(next.series, "net_migration");
  assert.equal(next.compare, "fertility_rate");
  assert.equal(next.chart, "trend");
  assert.equal(next.region, undefined);
  assert.equal(next.q, undefined);
  assert.equal(next.log, undefined);
  assert.equal(next.sort, undefined);
  assert.notEqual(next.series, prior.series);
  assert.notEqual(next.chart, prior.chart);
});

test("a continuing topic keeps its full span and the latest news day", () => {
  const next = selectTopicContext({
    slug: "ukraine-war",
    countries: ["UKR"],
    days: ["2026-11-28", "2026-12-11"],
    historyStart: 2014,
    sources: [
      {
        title: "Ukraine children displaced",
        summary: "More than 38,000 Ukrainian children have been displaced to Russia. The war continues.",
      },
    ],
  });
  assert.equal(next.date, "2026-12-11");
  assert.equal(next.country, "UKR");
  assert.equal(next.series, "conflict_deaths");
  assert.equal(next.compare, "refugee_origin");
});

test("a stored series list is what the topic opens", () => {
  const next = selectTopicContext({
    slug: "serbia-factory-blast",
    focusIso: "SRB",
    seriesCodes: ["disaster_deaths"],
    sources: [{ title: "Serbia factory blasts", summary: "Rescuers recovered two more bodies." }],
  });
  assert.equal(next.country, "SRB");
  assert.equal(next.series, "disaster_deaths");
});

test("december 11 migration uses real finding columns and data-branch slugs", async () => {
  const sql = await readFile(new URL("../migrations/0037_dec11_topics.sql", import.meta.url), "utf8");
  assert.match(sql, /observed_on, topic, category, summary/);
  assert.doesNotMatch(sql, /interest_findings \(\s*observed_on, report_slug, country/s);
  assert.match(sql, /us-population-shrink-update/);
  assert.match(sql, /israel-eisenkot-deadline/);
  assert.match(sql, /world-population-estimate-dec11/);
  assert.match(sql, /\('us-population-decline', 'us-population-shrink-update'\)/);
  assert.doesNotMatch(sql, /\('us-population-decline',\s*\n\s*'US/);
  assert.match(sql, /migrations\/rollback\/0037_dec11_topics\.sql/);
});
