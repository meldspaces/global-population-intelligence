import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { compareCountries, contextReading, dualSeriesRows, formatAxis, indicatorByCode, seriesReadings } from "./model.ts";

type Point = [number, number, ...number[]];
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

test("drug prevalence and urban share cite the published file and do not invent a missing year", () => {
  const cannabis = indicatorByCode("cannabis_prevalence");
  assert.match(cannabis.citation, /UNODC/);
  assert.equal(seriesReadings("cannabis_prevalence", 2022, false).find((row) => row.iso3 === "KEN")?.value, 2.1);
  assert.equal(seriesReadings("cannabis_prevalence", 2021, false).find((row) => row.iso3 === "KEN"), undefined);
  const urban = indicatorByCode("urban_population_share");
  assert.match(urban.source, /World Urbanization Prospects/);
  const usa = seriesReadings("urban_population_share", 2024, false).find((row) => row.iso3 === "USA");
  assert.ok(usa && Math.abs(usa.value - 80.12) < 0.02);
  const fertility = seriesReadings("fertility_rate", 2023, false).find((row) => row.iso3 === "USA");
  assert.equal(fertility?.value, 1.624);
  const fertilityProjection = seriesReadings("fertility_rate", 2025, false).find((row) => row.iso3 === "USA");
  assert.equal(fertilityProjection?.value, 1.623);
  assert.match(indicatorByCode("median_age").citation, /World Population Prospects/);
  assert.match(indicatorByCode("net_migration").source, /SM\.POP\.NETM/);
  const migration2024 = seriesReadings("net_migration", 2024, false).find((row) => row.iso3 === "USA");
  const migration2025 = seriesReadings("net_migration", 2025, false).find((row) => row.iso3 === "USA");
  assert.equal(migration2024?.value, 1286132);
  assert.equal(migration2025?.value, 1230663);
  assert.match(indicatorByCode("high_tech_export_share").source, /TX\.VAL\.TECH\.MF\.ZS/);
  const highTechUsa = seriesReadings("high_tech_export_share", 2025, false).find((row) => row.iso3 === "USA");
  const highTechChn = seriesReadings("high_tech_export_share", 2025, false).find((row) => row.iso3 === "CHN");
  assert.equal(highTechUsa?.value, 26.5);
  assert.equal(highTechChn?.value, 26.73);
  assert.match(indicatorByCode("conflict_idps").source, /UNHCR/);
  const idpUkr = seriesReadings("conflict_idps", 2025, false).find((row) => row.iso3 === "UKR");
  const idpSdn = seriesReadings("conflict_idps", 2025, false).find((row) => row.iso3 === "SDN");
  assert.equal(idpUkr?.value, 3712000);
  assert.equal(idpSdn?.value, 9139309);
});

test("population and life expectancy keep the published 2023 row and the 1930 file years", () => {
  for (const code of ["population", "life_expectancy"] as const) {
    const series = warehouse.series[code];
    assert.ok(series, code);
    assert.ok(Object.keys(series).length >= 150, code);
    const usa = (series.USA ?? []).find((point) => point[0] === 2023);
    assert.ok(usa && usa[1] > 0, `${code} USA 2023`);
    assert.equal((series.USA ?? []).some((point) => point[0] === 1930), true);
  }
  const projected = (warehouse.series.population.USA ?? []).find((point) => point[0] === 2026);
  assert.equal(projected?.[1], 349035484);
  assert.equal(projected?.[2], 1);
  assert.equal((warehouse.series.life_expectancy.USA ?? []).some((point) => point[0] === 2026), false);
  const lifeProjection = seriesReadings("life_expectancy", 2026, false).find((row) => row.iso3 === "USA");
  assert.ok(lifeProjection && Math.abs(lifeProjection.value - 79.76) < 0.01);
});
test("calorie supply gains published years and does not invent Palestine", () => {
  const sudan = warehouse.series.calorie_supply.SDN ?? [];
  assert.ok(sudan.some((point) => point[0] === 2022));
  assert.ok(sudan.some((point) => point[0] === 2024));
  assert.equal(warehouse.series.calorie_supply.PSE, undefined);
});

test("a news year uses the latest row at or before that year", () => {
  const population = contextReading("population", "USA", 2026, true);
  assert.equal(population?.year, 2026);
  assert.equal(population?.kind, "projection");
  assert.equal(population?.value, 349035484);
  const calories = contextReading("calorie_supply", "AFG", 2026, true);
  assert.equal(calories?.year, 2024);
  assert.ok(calories && calories.value > 2000);
  const conflict = contextReading("conflict_deaths", "AFG", 2026, true);
  assert.equal(conflict?.year, 2026);
  assert.equal(conflict?.value, 743);
  assert.equal(contextReading("population", "USA", 2020, false)?.year, 2020);
  assert.equal(contextReading("population", "USA", 2026, false)?.kind, "projection");
  const world = contextReading("population", null, 2026, true);
  assert.equal(world?.year, 2026);
  assert.equal(world?.kind, "projection");
  assert.ok(world && world.value > 8_000_000_000);
  const history = contextReading("population", "USA", 2023, false);
  assert.equal(history?.year, 2023);
  assert.equal(history?.kind, undefined);
  assert.equal(history?.value, 343477330);
});

test("pinned countries share a year and mark the higher and lower figure", () => {
  const [population] = compareCountries(["USA", "ITA"], 2023, ["population"]);
  assert.equal(population.cells.find((cell) => cell.iso3 === "USA")?.value, 343477330);
  const italy = population.cells.find((cell) => cell.iso3 === "ITA")?.value;
  assert.ok(italy && italy > 0 && italy < 343477330);
  assert.equal(population.high, "USA");
  assert.equal(population.low, "ITA");
  assert.equal(population.spread, 343477330 - italy);
  const empty = compareCountries(["USA", "ITA"], 1800, ["population"]);
  assert.equal(empty[0].spread, null);
  assert.ok(empty[0].cells.every((cell) => cell.value === null));
});

test("a compared series keeps its own values and the axis shows units", () => {
  const rows = dualSeriesRows("gdp_per_capita", "alcohol_per_capita", ["UKR", "RUS"]);
  const both = rows.find(
    (row) =>
      row["UKR|gdp_per_capita"] != null &&
      row["RUS|gdp_per_capita"] != null &&
      row["UKR|alcohol_per_capita"] != null &&
      row["RUS|alcohol_per_capita"] != null,
  );
  assert.ok(both);
  assert.ok((both["UKR|gdp_per_capita"] ?? 0) > 1000);
  assert.ok((both["UKR|alcohol_per_capita"] ?? 0) < 40);
  const exactHomicide = seriesReadings("homicide_rate_per_100k", 2026, false).length;
  const carriedHomicide = seriesReadings("homicide_rate_per_100k", 2026, true);
  assert.ok(carriedHomicide.length > exactHomicide);
  assert.ok(carriedHomicide.length > 150);
  assert.ok(carriedHomicide.every((row) => row.year <= 2026 && Number.isFinite(row.value)));
  const population = seriesReadings("population", 2026, true);
  assert.ok(population.length > 150);
  assert.ok(population.every((row) => row.year <= 2026));
  assert.equal(formatAxis(45000, indicatorByCode("gdp_per_capita")), "$45k");
  assert.equal(formatAxis(8.7, indicatorByCode("alcohol_per_capita")), "8.7 L");
});
