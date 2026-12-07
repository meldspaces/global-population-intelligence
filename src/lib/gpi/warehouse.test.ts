import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { contextReading } from "./model.ts";

type Point = [number, number];
type Warehouse = {
  indicators: { code: string }[];
  series: Record<string, Record<string, Point[]>>;
};

const warehouse = JSON.parse(
  readFileSync(new URL("./warehouse.json", import.meta.url), "utf8"),
) as Warehouse;

const REQUIRED = [
  "homicide_rate_per_100k",
  "calorie_supply",
  "conflict_deaths",
  "gdp_per_capita",
  "alcohol_per_capita",
  "temperature_anomaly",
];

test("every planned indicator has country-year rows", () => {
  const codes = new Set(warehouse.indicators.map((indicator) => indicator.code));
  for (const code of REQUIRED) {
    assert.ok(codes.has(code), `missing indicator ${code}`);
    const series = warehouse.series[code];
    const countries = Object.keys(series ?? {}).length;
    const points = Object.values(series ?? {}).reduce((sum, pts) => sum + pts.length, 0);
    assert.ok(countries >= 150, `${code} countries ${countries}`);
    assert.ok(points >= 3000, `${code} points ${points}`);
  }
});

test("United States has a 2020 row for every indicator, including an explicit conflict zero", () => {
  for (const code of REQUIRED) {
    const row = (warehouse.series[code]?.USA ?? []).find((point) => point[0] === 2020);
    assert.ok(row, `${code} missing USA 2020`);
  }
  const conflict = (warehouse.series.conflict_deaths.USA ?? []).find((point) => point[0] === 2020);
  assert.equal(conflict?.[1], 0);
});

test("population and life expectancy are published country-year tables from 1950", () => {
  for (const code of ["population", "life_expectancy"] as const) {
    const series = warehouse.series[code];
    assert.ok(series, code);
    assert.ok(Object.keys(series).length >= 150, code);
    const usa = (series.USA ?? []).find((point) => point[0] === 2023);
    assert.ok(usa && usa[1] > 0, `${code} USA 2023`);
    assert.equal((series.USA ?? []).some((point) => point[0] < 1950), false);
  }
});
test("calorie supply gains published years and does not invent Palestine", () => {
  const sudan = warehouse.series.calorie_supply.SDN ?? [];
  assert.ok(sudan.some((point) => point[0] === 2022));
  assert.ok(sudan.some((point) => point[0] === 2024));
  assert.equal(warehouse.series.calorie_supply.PSE, undefined);
});

test("a news year uses the latest row at or before that year", () => {
  const population = contextReading("population", "USA", 2026, true);
  assert.equal(population?.year, 2023);
  assert.ok(population && population.value > 300_000_000);
  const calories = contextReading("calorie_supply", "AFG", 2026, true);
  assert.equal(calories?.year, 2024);
  assert.ok(calories && calories.value > 2000);
  const conflict = contextReading("conflict_deaths", "AFG", 2026, true);
  assert.equal(conflict?.year, 2026);
  assert.equal(conflict?.value, 743);
  assert.equal(contextReading("population", "USA", 2020, false)?.year, 2020);
  assert.equal(contextReading("population", "USA", 2026, false), null);
  const world = contextReading("population", null, 2026, true);
  assert.equal(world?.year, 2023);
  assert.ok(world && world.value > 8_000_000_000);
});
