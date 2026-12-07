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

test("the same story on two days stays one topic", () => {
  const catalog = [{ slug: "ukraine-war", normalizedKey: "ukraine-war" }, { slug: "bogor-mine-flood", normalizedKey: "bogor-mine-flood" }];
  const first = matchTopic({ name: "A missile strike hits Kyiv", summary: "Ukraine reports deaths." }, catalog);
  const second = matchTopic({ name: "Drone attack on Kyiv kills ten", summary: "The Ukraine war continues." }, catalog);
  assert.equal(first.slug, "ukraine-war");
  assert.equal(second.slug, "ukraine-war");
  assert.equal(first.created, false);
  assert.equal(second.created, false);
  const flood = matchTopic({ slug: "bogor-flood-deaths", summary: "Another body is found at the Bogor mine." }, catalog);
  assert.equal(flood.slug, "bogor-mine-flood");
  assert.equal(flood.created, false);
});

test("a different subject is a new slug, not a copy", () => {
  const fresh = matchTopic({ name: "Assam delimitation seats" }, topics);
  assert.equal(fresh.created, true);
  assert.equal(fresh.slug, "assam-delimitation-seats");
});
