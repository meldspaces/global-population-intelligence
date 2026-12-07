import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { COUNTRY_LIMIT, toggleCountryList } from "./page-url.mjs";

test("a country click toggles and a sixth country is refused", () => {
  assert.equal(COUNTRY_LIMIT, 5);
  assert.deepEqual(toggleCountryList(["UKR"], "ROU"), ["UKR", "ROU"]);
  assert.deepEqual(toggleCountryList(["UKR", "ROU"], "UKR"), ["ROU"]);
  assert.deepEqual(toggleCountryList(["USA", "ITA", "FRA", "DEU", "GBR"], "CAN"), ["USA", "ITA", "FRA", "DEU", "GBR"]);
  assert.deepEqual(toggleCountryList(["USA", "ITA", "FRA", "DEU", "GBR"], "USA"), ["ITA", "FRA", "DEU", "GBR"]);
});

test("the main map toggles countries and drills only the United States", async () => {
  const map = await readFile(new URL("../src/components/gpi/map-view.tsx", import.meta.url), "utf8");
  const home = await readFile(new URL("../src/routes/index.tsx", import.meta.url), "utf8");
  assert.match(map, /STATE_LAYERS: Record<string, string> = \{ USA: "US" \}/);
  assert.match(map, /selectRef\.current\(iso3\)/);
  assert.match(map, /id: "state-fill"/);
  assert.doesNotMatch(home, /features=\{states/);
  assert.match(home, /subnational=\{stateFeatures\}/);
  assert.match(home, /toggleCountryList\(selected, iso3\)/);
  assert.match(home, /className="drill-toggle"/);
});
