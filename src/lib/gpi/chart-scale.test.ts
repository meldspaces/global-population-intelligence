import assert from "node:assert/strict";
import test from "node:test";
import {
  axisDomain,
  buildChartRows,
  groupAxes,
  linePaint,
  tipText,
  type SeriesSpec,
} from "./chart-scale.ts";

const gdp: SeriesSpec = { code: "gdp_per_capita", short: "GDP / person", unit: "2021 intl. $", decimals: 0, diverging: false };
const fertility: SeriesSpec = { code: "fertility_rate", short: "Fertility", unit: "births per woman", decimals: 2, diverging: false };
const population: SeriesSpec = { code: "population", short: "Population", unit: "people", decimals: 0, diverging: false };
const refugees: SeriesSpec = { code: "refugee_asylum", short: "Refugees", unit: "people", decimals: 0, diverging: false };
const migration: SeriesSpec = { code: "net_migration", short: "Migration", unit: "people", decimals: 0, diverging: true };
const urban: SeriesSpec = { code: "urban_population_share", short: "Urban", unit: "% of population", decimals: 1, diverging: false };

test("mixed units stay on separate axes", () => {
  const groups = groupAxes([
    { ...gdp, values: [20000, 74000] },
    { ...fertility, values: [1.6, 2.1] },
  ]);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0].codes, ["gdp_per_capita"]);
  assert.deepEqual(groups[1].codes, ["fertility_rate"]);
});

test("same unit with a 10x range splits so the small series is not flattened", () => {
  const groups = groupAxes([
    { ...population, values: [330_000_000, 343_000_000] },
    { ...refugees, values: [200_000, 400_000] },
  ]);
  assert.equal(groups.length, 2);
});

test("same unit and similar magnitude share one axis", () => {
  const groups = groupAxes([
    { ...urban, values: [78, 80] },
    { code: "migrant_stock_share", short: "Migrant stock", unit: "% of population", decimals: 1, diverging: false, values: [12, 15] },
  ]);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].codes, ["urban_population_share", "migrant_stock_share"]);
});

test("three units make three axis groups", () => {
  const groups = groupAxes([
    { ...gdp, values: [74000] },
    { ...fertility, values: [1.6] },
    { ...population, values: [343_000_000] },
  ]);
  assert.equal(groups.length, 3);
});

test("non-negative domains start at zero unless a tight range would be unreadable", () => {
  const wide = axisDomain([10, 80, 40]);
  assert.equal(wide.domain[0], 0);
  assert.ok(wide.domain[1] >= 80);
  const tight = axisDomain([1.5, 1.7, 1.62]);
  assert.equal(tight.tight, true);
  assert.ok(tight.domain[0] > 0);
  assert.ok(tight.domain[0] <= 1.5);
  assert.ok(tight.domain[1] >= 1.7);
});

test("diverging series keep negative values and zero", () => {
  const domain = axisDomain([-1200, 400, 80], { diverging: true });
  assert.ok(domain.domain[0] <= -1200);
  assert.ok(domain.domain[1] >= 400);
  assert.ok(domain.domain[0] < 0);
});

test("log stays off when a series has zero or a negative", () => {
  const blocked = axisDomain([0, 4, 9], { log: true });
  assert.equal(blocked.log, false);
  assert.equal(blocked.logBlocked, true);
  const allowed = axisDomain([2, 4, 9], { log: true });
  assert.equal(allowed.log, true);
});

test("rows keep raw values beside index and change, and gaps stay empty", () => {
  const read = (code: string, iso: string, year: number) => {
    if (iso !== "USA") return null;
    if (code === "gdp_per_capita") return year === 2022 ? null : year === 2021 ? 70000 : 74351;
    if (code === "fertility_rate") return year === 2021 ? 1.66 : 1.62;
    return null;
  };
  const raw = buildChartRows({
    years: [2021, 2022, 2023],
    isos: ["USA"],
    codes: ["gdp_per_capita", "fertility_rate"],
    scale: "raw",
    read,
  });
  assert.equal(raw[1]["USA|gdp_per_capita"], null);
  assert.equal(raw[1]["USA|gdp_per_capita__raw"], null);
  assert.equal(raw[2]["USA|gdp_per_capita"], 74351);
  const indexed = buildChartRows({
    years: [2021, 2022, 2023],
    isos: ["USA"],
    codes: ["gdp_per_capita"],
    scale: "index",
    read,
  });
  assert.equal(indexed[0]["USA|gdp_per_capita__raw"], 70000);
  assert.equal(indexed[2]["USA|gdp_per_capita__raw"], 74351);
  assert.equal(indexed[0]["USA|gdp_per_capita"], 0);
  assert.equal(indexed[2]["USA|gdp_per_capita"], 100);
  const changed = buildChartRows({
    years: [2021, 2022, 2023],
    isos: ["USA"],
    codes: ["fertility_rate"],
    scale: "change",
    read,
  });
  assert.equal(changed[0]["USA|fertility_rate__base"], 2021);
  assert.equal(changed[2]["USA|fertility_rate__raw"], 1.62);
  assert.ok(Math.abs(Number(changed[2]["USA|fertility_rate"]) - ((1.62 - 1.66) / 1.66) * 100) < 1e-9);
});

test("tooltip shows the real value first and never treats a gap as zero", () => {
  assert.equal(
    tipText({ name: "United States · Fertility", raw: 1.62, plotted: 43, scale: "index", spec: fertility }),
    "United States · Fertility: 1.62 births per woman · index 43.0",
  );
  assert.equal(
    tipText({ name: "United States · GDP / person", raw: 74351, plotted: 12.5, scale: "change", spec: gdp, baseYear: 1990 }),
    "United States · GDP / person: $74,351 · +12.5% vs 1990",
  );
  assert.equal(
    tipText({ name: "United States · GDP / person", raw: null, plotted: null, scale: "raw", spec: gdp }),
    "United States · GDP / person: No available data",
  );
  assert.equal(
    tipText({ name: "United States · Migration", raw: -1200, plotted: -1200, scale: "raw", spec: migration }),
    "United States · Migration: −1,200 people",
  );
});

test("country colour and series dash never collide at 5 by 5", () => {
  const colors = ["#1c1915", "#b4532a", "#3e5c73", "#6b7c4a", "#8a6232"];
  const seen = new Set<string>();
  for (let country = 0; country < 5; country += 1) {
    for (let series = 0; series < 5; series += 1) {
      const paint = linePaint(country, series, colors);
      const key = `${paint.color}|${paint.dash}`;
      assert.equal(seen.has(key), false, key);
      seen.add(key);
    }
  }
  assert.equal(seen.size, 25);
});
