import assert from "node:assert/strict";
import { test } from "node:test";
import { assignRanks, rankScore } from "./rank-formula.mjs";

test("a fresh high-interest topic outranks an old quiet one", () => {
  const hot = rankScore({ interest: 90, coverageCount: 8, daysSince: 0 });
  const cold = rankScore({ interest: 0, coverageCount: 1, daysSince: 40 });
  assert.ok(hot > cold);
  const ranked = assignRanks([
    { slug: "b", rankScore: cold },
    { slug: "a", rankScore: hot },
  ]);
  assert.equal(ranked[0].slug, "a");
  assert.equal(ranked[0].rankIndex, 1);
});
