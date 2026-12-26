import assert from "node:assert/strict";
import test from "node:test";
import { isVagueTitle, publicTopicTitle, shortTitle, wordCount } from "./short-title.mjs";
import { relevantSeries } from "./topic-series.mjs";

test("a topic title is two to five words", () => {
  const samples = [
    ["Fertility treatment limits", ""],
    ["At least four workers were killed in Ujjain after a food plant accident", ""],
    ["An Israeli airstrike in Rafah killed 20 people, the health ministry said.", ""],
    ["Sudan conflict", ""],
    ["Bangladesh garment workers protest the wage board in Mirpur and Savar", "garment wage"],
  ];
  for (const [title, summary] of samples) {
    const short = shortTitle(title, summary);
    const count = wordCount(short);
    assert.ok(count >= 2 && count <= 5, `${JSON.stringify(short)} has ${count} words`);
  }
  assert.equal(shortTitle("Fertility treatment limits"), "Fertility treatment limits");
  assert.equal(
    shortTitle("Aging accelerates as fertility stays below replacement.", "Old-age dependency ratios are rising fast."),
    "Aging world dependency",
  );
  assert.notEqual(
    shortTitle("Eisenkot faces a Sunday deadline to form a government.", "The rival is racing the deadline."),
    "Eisenkot deaths",
  );
  assert.equal(shortTitle("Sudan conflict"), "Sudan conflict");
  assert.equal(shortTitle("Garment workers have been killed in protests over the wage", "Bangladesh garment"), "Bangladesh garment unrest");
  assert.equal(shortTitle("Denmark event", "Twelve people were killed off Denmark."), "Denmark deaths");
  assert.equal(shortTitle("Attack event"), "");
  assert.equal(isVagueTitle("Around event"), true);
  assert.equal(isVagueTitle("Hormuz Another event"), true);
  assert.equal(isVagueTitle("Ukraine war"), false);
  assert.equal(shortTitle("Ukraine war report"), "Ukraine war");
  assert.equal(shortTitle("Palestine battle deaths"), "Gaza conflict");
  assert.equal(shortTitle("Yemen conflict", "Talks also mentioned Ukraine."), "Yemen conflict");
  assert.equal(shortTitle("Nepali peacekeepers killed", "Four peacekeepers were killed."), "Nepali peacekeepers killed");
  assert.equal(shortTitle("UN projects famine in three South Sudan counties by March 2027"), "South Sudan famine");
  assert.equal(
    publicTopicTitle("UN concerned as nearly 17,000 displaced in Haiti's Carrefour", "", "haiti-carrefour-displacement", "Haiti Carrefour displacement"),
    "Haiti Carrefour displacement",
  );
  assert.notEqual(publicTopicTitle("UN concerned as nearly 17,000 displaced in Haiti's Carrefour", "", "haiti-carrefour-displacement"), "");
  assert.equal(
    publicTopicTitle("Pope Leo calls for compassion for those suffering in Ukraine, Gaza and Sudan", "", "gaza-conflict"),
    "Gaza conflict",
  );
});

test("a topic picks the published series that match its subject", () => {
  assert.equal(relevantSeries("fertility-treatment-limits Fertility treatment limits")[0], "fertility_rate");
  assert.equal(relevantSeries("sudan-battle-deaths Sudan conflict")[0], "conflict_deaths");
  assert.equal(relevantSeries("alaska-earthquake Earthquake deaths")[0], "earthquake_deaths");
  assert.ok(relevantSeries("greece-irregular-migrants Greece migrant arrivals").includes("net_migration"));
  assert.equal(relevantSeries("us-china-chip-curbs US China chip curbs")[0], "high_tech_export_share");
});
