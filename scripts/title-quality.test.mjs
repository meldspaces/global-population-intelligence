import assert from "node:assert/strict";
import test from "node:test";
import { flagTitles, titleProblems } from "./title-quality.mjs";

test("empty, sentence, numeric, report, and generic titles are flagged", () => {
  assert.deepEqual(titleProblems(""), ["empty"]);
  assert.deepEqual(titleProblems("   "), ["empty"]);
  assert.deepEqual(titleProblems("Gambians voted for president."), ["sentence"]);
  assert.deepEqual(titleProblems("Brooklyn Deaths 2"), ["numeric-suffix"]);
  assert.deepEqual(titleProblems("Ebola Drc report"), ["trailing-report"]);
  assert.deepEqual(titleProblems("Attack deaths"), ["generic"]);
  assert.deepEqual(titleProblems("Gunmen deaths"), ["generic"]);
  assert.deepEqual(titleProblems("Denmark event"), ["generic"]);
  assert.deepEqual(titleProblems("Yemen conflict"), []);
  assert.deepEqual(titleProblems("Brooklyn home fire"), []);
  assert.deepEqual(titleProblems("UK heat deaths"), []);
  assert.deepEqual(titleProblems("Niger guard attack"), []);
  assert.deepEqual(titleProblems("Kyiv drone attack"), []);
});

test("the run report can list the slugs that still need a name", () => {
  const flagged = flagTitles([
    { slug: "yemen-conflict", title: "Yemen conflict" },
    { slug: "gambia-election", title: "Gambians voted for president." },
    { slug: "krak-deaths", title: "Krak Deaths report" },
  ]);
  assert.equal(flagged.length, 2);
  assert.equal(flagged[0].slug, "gambia-election");
  assert.equal(flagged[1].problems[0], "trailing-report");
});
