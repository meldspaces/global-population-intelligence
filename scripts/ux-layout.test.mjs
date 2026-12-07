import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
const map = await readFile(new URL("../src/components/gpi/map-view.tsx", import.meta.url), "utf8");
const page = await readFile(new URL("../src/routes/index.tsx", import.meta.url), "utf8");
const board = await readFile(new URL("../src/components/gpi/topic-board.tsx", import.meta.url), "utf8");
const ticker = await readFile(new URL("../src/components/gpi/series-ticker.tsx", import.meta.url), "utf8");
const slider = await readFile(new URL("../src/components/gpi/date-slider.tsx", import.meta.url), "utf8");
const rank = await readFile(new URL("../src/components/gpi/country-rank.tsx", import.meta.url), "utf8");
const dashboard = await readFile(new URL("../src/components/gpi/dashboard.tsx", import.meta.url), "utf8");
const report = await readFile(new URL("../src/components/gpi/report-view.tsx", import.meta.url), "utf8");
const home = await readFile(new URL("../src/routes/index.tsx", import.meta.url), "utf8");
const chart = await readFile(new URL("../src/components/gpi/trend-chart.tsx", import.meta.url), "utf8");

test("scrollable strips hide the scrollbar and stay scrollable", () => {
  const hidden = css.slice(css.indexOf(".scroll-quiet,"), css.indexOf(".site-header"));
  assert.ok(hidden.length > 100);
  for (const name of [".series-ticker", ".topic-rail", ".param-chips", ".chip-row", ".table-wrap", ".deck-scroll", ".picker-panel", ".flag-ribbon", ".map-preview", ".matches"]) {
    assert.ok(hidden.includes(name), name);
    assert.ok(hidden.includes(`${name}::-webkit-scrollbar`), `${name} webkit`);
  }
  assert.match(hidden, /scrollbar-width:\s*none/);
  assert.match(hidden, /display:\s*none/);
  for (const rule of [".series-ticker", ".topic-rail", ".chip-row", ".table-wrap", ".flag-ribbon"]) {
    assert.match(css, new RegExp(`${rule.replace(".", "\\.")}\\s*\\{[^}]*overflow-x:\\s*auto`));
  }
  assert.match(css, /\.deck-scroll\s*\{[^}]*overflow:\s*auto/);
  assert.match(css, /\.picker-panel\s*\{[^}]*overflow:\s*auto/);
  assert.match(css, /\.map-preview\s*\{[^}]*overflow:\s*auto/);
});

test("the series ribbon is one line with an edge fade", () => {
  assert.match(css, /\.ticker-name[\s\S]*white-space:\s*nowrap/);
  assert.match(css, /\.ticker-card[\s\S]*flex:\s*0 0 10\.6rem/);
  assert.match(css, /\.series-ticker[\s\S]*mask-image:\s*linear-gradient/);
});

test("the map has no zoom buttons and uses cooperative gestures", () => {
  assert.doesNotMatch(map, /NavigationControl/);
  assert.match(map, /cooperativeGestures:\s*true/);
});

test("param pills use public labels and countries are not listed twice", () => {
  assert.match(page, /indicatorByCode\(seriesCode\)\.short/);
  assert.match(page, /trend:\s*"Trend"/);
  assert.doesNotMatch(board, /picker-chips/);
  assert.match(board, /className="sr-only">Filter timeline/);
  assert.match(board, /placeholder="Add a country"/);
});

test("ribbon, search, and calendar keep the page from jumping", () => {
  assert.match(ticker, /focus\(\{\s*preventScroll:\s*true\s*\}\)/);
  assert.match(ticker, /resetScroll:\s*false/);
  assert.match(board, /focus\(\{\s*preventScroll:\s*true\s*\}\)/);
  assert.match(slider, /window\.scrollTo\(0,\s*y\)/);
});

test("the chart is full width and a compare series has its own axis", () => {
  assert.match(chart, /dualSeriesRows/);
  assert.match(chart, /yAxisId="right"/);
  assert.match(chart, /citation-list/);
  assert.match(chart, /formatAxis/);
  assert.match(css, /\.chart-panel\.is-expanded/);
  assert.match(css, /\.chart-tools \.compare select[\s\S]*border-radius:\s*999px/);
  assert.match(css, /grid-template-columns:\s*1fr/);
});

test("a pin in the report is the country selection", () => {
  assert.match(rank, /className="pin-toggle"/);
  assert.match(rank, /country-compare/);
  assert.match(rank, /cmp-high/);
  assert.match(rank, /cmp-low/);
  assert.match(dashboard, /onToggleCountry/);
  assert.match(report, /onToggle=\{onToggleCountry\}/);
  assert.doesNotMatch(dashboard, /setPins/);
  assert.match(home, /onToggleCountry=\{toggleCountry\}/);
  assert.match(home, /toggleCountryList\(countries, iso3\)/);
});

test("the header is a sticky row of date, calendar, and country", () => {
  assert.match(css, /\.site-header\s*\{[^}]*position:\s*sticky/);
  assert.match(css, /grid-template-areas:\s*"readout timeline calendar filter"/);
  assert.match(css, /\.header-tools \.day-calendar\s*\{[^}]*background:\s*var\(--glass\)/);
  assert.match(css, /\.day-calendar input,\s*\.finder input\s*\{[^}]*background:\s*var\(--glass\)/);
});
