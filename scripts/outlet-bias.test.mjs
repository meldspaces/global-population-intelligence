import assert from "node:assert/strict";
import test from "node:test";
import { coverageSplit, leaningForDomain, leaningFromAlignments } from "./outlet-bias.mjs";

test("a single Wikidata alignment maps to one bucket", () => {
  assert.equal(leaningFromAlignments(["Q737014"]), "Lean left");
  assert.equal(leaningFromAlignments(["Q6587194"]), "Center");
  assert.equal(leaningFromAlignments(["Q164597"]), "Left");
  assert.equal(leaningFromAlignments(["Q76074"]), "Right");
});

test("a conflict or a missing alignment stays Unrated", () => {
  assert.equal(leaningFromAlignments(["Q737014", "Q6587194"]), "Unrated");
  assert.equal(leaningFromAlignments(["Q737014", "Q76074"]), "Unrated");
  assert.equal(leaningFromAlignments([]), "Unrated");
  assert.equal(leaningFromAlignments(["Q29627"]), "Unrated");
  assert.equal(leaningFromAlignments(["Q737014", "Q162719"]), "Lean left");
});

test("stored outlets use the retrieved Wikidata snapshot", () => {
  assert.equal(leaningForDomain("theguardian.com"), "Lean left");
  assert.equal(leaningForDomain("www.ft.com"), "Center");
  assert.equal(leaningForDomain("apnews.com"), "Center");
  assert.equal(leaningForDomain("jornada.com.mx"), "Left");
  assert.equal(leaningForDomain("indianexpress.com"), "Unrated");
  assert.equal(leaningForDomain("bbc.com"), "Unrated");
  assert.equal(leaningForDomain("bbc.co.uk"), "Unrated");
  assert.equal(leaningForDomain("reuters.com"), "Unrated");
  assert.equal(leaningForDomain("edition.cnn.com"), "Unrated");
  assert.equal(leaningForDomain("m.theguardian.com"), "Lean left");
  assert.equal(leaningForDomain("ap.org"), "Center");
  assert.equal(leaningForDomain("example.test"), "Unrated");
});

test("story share and outlet share are counted separately", () => {
  const split = coverageSplit([
    { domain: "theguardian.com", leaning: "Lean left" },
    { domain: "theguardian.com", leaning: "Lean left" },
    { domain: "ft.com", leaning: "Center" },
    { domain: "reuters.com", leaning: "Unrated" },
  ]);
  assert.equal(split.stories, 4);
  assert.equal(split.outlets, 3);
  assert.equal(split.story["Lean left"], 50);
  assert.equal(split.story.Center, 25);
  assert.equal(split.story.Unrated, 25);
  assert.equal(split.outlet["Lean left"], 33.3);
  assert.equal(split.outlet.Center, 33.3);
  assert.equal(split.outlet.Unrated, 33.3);
});

test("an empty day has no split to invent", () => {
  const split = coverageSplit([]);
  assert.equal(split.stories, 0);
  assert.equal(split.outlets, 0);
  assert.equal(split.unrated, 0);
});
