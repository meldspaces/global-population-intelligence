import assert from "node:assert/strict";
import { test } from "node:test";
import { auditInterestDays, auditSeries, auditWarehouse, SERIES_RULES } from "./coverage-rules.mjs";

test("a duplicate year and a unit error are invalid, and 1274 calories are historical", () => {
  const calorie = auditSeries(
    "calorie_supply",
    { GBR: [[1274, 2203], [1961, 3280], [1961, 3000], [1962, 9000]] },
    SERIES_RULES,
  );
  assert.equal(calorie.historicalBeforeModern, 1);
  assert.deepEqual(calorie.historicalExamples, [["GBR", 1274]]);
  assert.equal(calorie.duplicates, 1);
  assert.ok(calorie.invalid >= 2);
});

test("missing modern years are gaps and are not filled", () => {
  const population = auditSeries("population", { USA: [[2020, 331000000], [2023, 343000000]] }, SERIES_RULES);
  assert.equal(population.latestYear, 2023);
  assert.ok(population.missingYears > 90);
  assert.equal(population.countriesWithInternalGaps, 1);
});

test("december interest days are counted and earlier news days stay listed", () => {
  const days = auditInterestDays(["2026-12-01", "2026-12-07"], "2026-12-07");
  assert.equal(days.decemberDays, 7);
  assert.equal(days.decemberCovered, 2);
  assert.ok(days.decemberMissing.includes("2026-12-02"));
  assert.ok(days.missing.includes("2026-11-01"));
});

test("the shipped warehouse has no invalid cells", async () => {
  const { readFile } = await import("node:fs/promises");
  const warehouse = JSON.parse(await readFile(new URL("../src/lib/gpi/warehouse.json", import.meta.url), "utf8"));
  const report = auditWarehouse(warehouse);
  assert.equal(report.invalid, 0);
  const calories = report.series.find((row) => row.code === "calorie_supply");
  assert.ok(calories.historicalBeforeModern > 0);
  assert.equal(calories.latestYear, 2024);
  const population = report.series.find((row) => row.code === "population");
  assert.equal(population.yearsCovered, 97);
  assert.equal(population.projectionYears, 3);
  assert.equal(population.latestYear, 2026);
  assert.equal(population.gaps.some((gap) => gap.iso === "USA"), false);
  const life = report.series.find((row) => row.code === "life_expectancy");
  assert.equal(life.yearsCovered, 94);
  assert.equal(life.latestYear, 2023);
});
