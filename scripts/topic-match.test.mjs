import assert from "node:assert/strict";
import { test } from "node:test";
import { matchTopic, normalizeKey } from "./topic-match.mjs";

const topics = [
  { slug: "aging-world-dependency", normalizedKey: "aging-world-dependency" },
  { slug: "us-population-shrink-update", normalizedKey: "us-population-shrink-update" },
];

test("the same story keeps its slug", () => {
  assert.equal(normalizeKey("Aging world dependency!"), "aging-world-dependency");
  const again = matchTopic({ name: "Aging world dependency ratios" }, topics);
  assert.equal(again.slug, "aging-world-dependency");
  assert.equal(again.created, false);
  const exact = matchTopic({ slug: "us-population-shrink-update" }, topics);
  assert.deepEqual(exact, { slug: "us-population-shrink-update", matched: true, created: false });
});

test("a different subject is a new slug, not a copy", () => {
  const fresh = matchTopic({ name: "Assam delimitation seats" }, topics);
  assert.equal(fresh.created, true);
  assert.equal(fresh.slug, "assam-delimitation-seats");
});
