import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isDailyDate,
  legacyPathToSearch,
  normalizeCountry,
  normalizeDate,
  pageHref,
  parsePageSearch,
  timelineMarks,
  topicSpanMarks,
  snapDate,
  toggleCountryList,
} from "./page-url.mjs";

test("years stay annual and news days stay daily", () => {
  assert.equal(normalizeDate("1975"), "1975");
  assert.equal(normalizeDate("1930"), "1930");
  assert.equal(normalizeDate("2026"), "2026");
  assert.equal(normalizeDate("1929"), null);
  assert.equal(normalizeDate("2026-12-07"), "2026-12-07");
  assert.equal(normalizeDate("2026-11-01"), "2026-11-01");
  assert.equal(normalizeDate("2026-10-31"), "2026");
  assert.equal(normalizeDate("1975-06-15"), "1975");
  assert.equal(normalizeDate("2026-02-31"), null);
  assert.equal(isDailyDate("2026-12-07"), true);
  assert.equal(isDailyDate("1975"), false);
});

test("country codes become alpha-3", () => {
  assert.equal(normalizeCountry("usa"), "USA");
  assert.equal(normalizeCountry("US"), "USA");
  assert.equal(normalizeCountry("it"), "ITA");
  assert.equal(normalizeCountry("ZZ"), null);
  assert.equal(normalizeCountry("XXX"), null);
});

test("search params and old paths share one address", () => {
  assert.deepEqual(parsePageSearch({ country: "us", date: "1975-01-01", topic: "Life_Expectancy" }), {
    country: "USA",
    date: "1975",
    topic: "life_expectancy",
  });
  assert.deepEqual(parsePageSearch({ day: "2026-12-07", topic: "aging-world-dependency", country: "ITA" }), {
    country: "ITA",
    date: "2026-12-07",
    topic: "aging-world-dependency",
  });
  assert.equal(
    pageHref({ country: "USA,ITA,USA", date: "2026-12-07", topic: "aging-world-dependency" }),
    "/?country=USA%2CITA&date=2026-12-07&topic=aging-world-dependency",
  );
  assert.equal(parsePageSearch({ region: "us-fl" }).region, "US-FL");
  assert.equal(parsePageSearch({ region: "us-fl" }).country, "USA");
  assert.equal(parsePageSearch({ country: "USA,ITA,FRA,DEU,GBR,CAN" }).country, "USA,ITA,FRA,DEU,GBR");
  assert.equal(parsePageSearch({ map: "states" }).region, "US");
  assert.equal(parsePageSearch({ map: "states" }).country, "USA");
  assert.equal(parsePageSearch({ map: "states" }).map, undefined);
  assert.equal(parsePageSearch({ series: "homicide" }).series, "homicide_rate_per_100k");
  assert.equal(pageHref({ series: "homicide_rate_per_100k" }), "/?series=homicide");
  assert.equal(parsePageSearch({ map: "nope" }).map, undefined);
  assert.equal(pageHref({ map: "preview", topic: "aging-world-dependency" }), "/?topic=aging-world-dependency&map=preview");
  assert.deepEqual(legacyPathToSearch("/days/2026-12-07/aging-world-dependency/ITA"), {
    country: "ITA",
    date: "2026-12-07",
    topic: "aging-world-dependency",
  });
  assert.deepEqual(legacyPathToSearch("/countries/US/population"), {
    country: "USA",
    topic: "population",
  });
  assert.equal(legacyPathToSearch("/nope"), null);
});

test("chart compare and log scale stay in the address", () => {
  assert.equal(parsePageSearch({ series: "gdp", compare: "alcohol", chart: "trend", log: "1" }).compare, "alcohol_per_capita");
  assert.equal(parsePageSearch({ series: "gdp", compare: "alcohol", log: "true" }).log, "1");
  assert.equal(parsePageSearch({ series: "gdp", compare: "gdp" }).compare, undefined);
  assert.equal(
    parsePageSearch({ series: "population", compare: "fertility,migration,dependency" }).compare,
    "fertility_rate,net_migration,old_age_dependency",
  );
  assert.equal(
    decodeURIComponent(pageHref({ series: "population", compare: "fertility_rate,net_migration,old_age_dependency" })),
    "/?series=population&compare=fertility,migration,dependency",
  );
  assert.equal(
    pageHref({ series: "gdp_per_capita", compare: "alcohol_per_capita", chart: "trend", log: "1" }),
    "/?chart=trend&series=gdp&compare=alcohol&log=1",
  );
});

test("pinning a country uses the same list and stops at five", () => {
  assert.deepEqual(toggleCountryList(["UKR"], "ROU"), ["UKR", "ROU"]);
  assert.deepEqual(toggleCountryList(["UKR", "ROU"], "UKR"), ["ROU"]);
  assert.deepEqual(toggleCountryList(["UKR", "UKR"], "ITA"), ["UKR", "ITA"]);
  assert.deepEqual(toggleCountryList(["USA", "ITA", "FRA", "DEU", "GBR"], "CAN"), ["USA", "ITA", "FRA", "DEU", "GBR"]);
  assert.deepEqual(toggleCountryList(["USA", "ITA", "FRA", "DEU", "GBR"], "USA"), ["ITA", "FRA", "DEU", "GBR"]);
});

test("a continuing topic slider is that topic's years and days", () => {
  const marks = topicSpanMarks(["2026-11-16", "2026-11-24"], 2014);
  assert.equal(marks[0], "2014");
  assert.ok(marks.includes("2022"));
  assert.equal(marks.at(-1), "2026-11-24");
  assert.equal(snapDate("2026-11-18", marks), "2026-11-16");
  assert.equal(snapDate("2022-06-01", ["2014", "2022", "2026-11-16"]), "2022");
});

test("the slider places years before November 2026 days", () => {
  const marks = timelineMarks(["2026-11-23", "2026-12-07", "2026-11-29"], "2026-12-07");
  assert.equal(marks[0], "1930");
  assert.equal(marks[marks.indexOf("2026") + 1], "2026-11-23");
  assert.ok(marks.includes("2026-12-07"));
  assert.equal(marks.filter((mark) => mark.length === 4).length, 97);
});
