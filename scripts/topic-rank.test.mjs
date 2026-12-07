import assert from "node:assert/strict";
import test from "node:test";
import { eventFor, rankDay } from "./topic-rank.mjs";
import { citationFromWikiLine } from "./news-file.mjs";

test("a Gaza line joins the existing Palestine topic", () => {
  const family = eventFor("An Israeli airstrike in Rafah killed 20 people, the health ministry said.");
  assert.equal(family.slug, "palestine-battle-deaths");
});

test("a Learjet crash keeps one event slug and a fragment redirects", () => {
  const ranked = rankDay(
    [
      {
        slug: "least-people-including-police-personnel",
        url: "https://example.com/learjet",
        title: "Least people including police personnel",
        summary: "A Learjet crashed in Greenacres, Florida, killing at least 8 people including police personnel.",
        publishedOn: "2026-11-01",
        create: true,
      },
    ],
    new Set(),
    new Set(),
  );
  assert.deepEqual(ranked.headlines, ["florida-learjet-crash"]);
  assert.equal(ranked.redirects[0].to, "florida-learjet-crash");
  assert.equal(ranked.dropped.length, 0);
});

test("a template parse is dropped", () => {
  const ranked = rankDay(
    [
      {
        slug: "template-target-href-template-params",
        url: "https://example.com/template",
        title: "Template",
        summary: "template target href template params",
        publishedOn: "2026-11-08",
        create: true,
      },
    ],
    new Set(),
    new Set(),
  );
  assert.deepEqual(ranked.headlines, []);
  assert.ok(ranked.dropped.includes("template-target-href-template-params"));
});

test("a wiki template line is not a citation", () => {
  const line = "* A template target href= was killed in the flood. [https://example.com/a (Example)]";
  assert.equal(citationFromWikiLine(line), null);
});
