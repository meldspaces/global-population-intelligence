import assert from "node:assert/strict";
import { test } from "node:test";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { cleanSummary, dayBrief, heatScore, humanDate, isInternalCopy, publicSentence, topicBrief } from "./public-copy.mjs";
import { parseBriefFile } from "./brief-file.mjs";

test("internal notes never become public sentences", () => {
  assert.equal(publicSentence("The toll was not imported."), null);
  assert.equal(publicSentence("BBC reports 10 students killed. The count was not imported."), "BBC reports 10 students killed.");
  assert.equal(isInternalCopy("Suggested next improvement: add a table"), true);
  assert.equal(isInternalCopy("We believe the government is clearly evil."), true);
});

test("briefs stay factual and name a source when one is stored", () => {
  assert.equal(
    topicBrief({ title: "Aging accelerates as fertility stays below replacement.", source: "reuters.com", day: "2026-12-07" }),
    "Aging accelerates as fertility stays below replacement. Source: reuters.com.",
  );
  assert.equal(topicBrief({ title: "The toll was not imported.", day: "2026-12-07" }), null);
  assert.match(dayBrief("2026-12-07", ["Aging accelerates.", "The count was not imported."]), /^7 December 2026\. Aging accelerates\.$/);
  assert.equal(isInternalCopy("Figures for 2026-12-07 come from the topics stored that day and the tables already on file."), true);
  assert.equal(isInternalCopy("Linked to a table"), true);
  assert.equal(isInternalCopy("Thin evidence"), true);
});

test("dates in prose are written out and boilerplate is dropped", () => {
  assert.equal(humanDate("2026-11-16"), "16 November 2026");
  assert.equal(isInternalCopy("Daily check. Empty cells were left empty."), true);
  assert.equal(
    cleanSummary("Read this exciting story from Time December 07, 2026 issue. A ferry sank."),
    "A ferry sank.",
  );
  assert.equal(cleanSummary("A curated weekday guide to major news, analysis and opinion. Denmark closed the strait."), "Denmark closed the strait.");
});

test("country heat uses the same 0-100 scale as topic rank", () => {
  assert.equal(heatScore(80, 2, 2), 90);
  assert.equal(heatScore(0, 0, 4), 0);
  assert.equal(heatScore(100, 4, 4), 100);
});

test("a brief file rejects loaded or internal sentences", () => {
  assert.throws(() =>
    parseBriefFile({ date: "2026-12-07", day: "The toll was not imported.", topics: [] }, "2026-12-07"),
  );
  const parsed = parseBriefFile(
    { date: "2026-12-07", day: "Three topics name a country.", topics: [{ slug: "aging-world-dependency", summary: "Fertility remains below replacement." }] },
    "2026-12-07",
  );
  assert.equal(parsed.topics[0].slug, "aging-world-dependency");
});

test("the interface does not render internal note fields", async () => {
  const banned = [
    "not imported",
    "headline count",
    "suggested next",
    "pipelineNote",
    "pipeline_note",
    "mechanical pass",
    "Nothing was invented",
    "Validation failures",
    "not a country-year",
    "not a battle-death",
    "Linked to a table",
    "Context only",
    "Tables on file",
    "Thin evidence",
    "topics stored that day",
    "tables already on file",
    "No country has been stored",
    "No post was stored",
    "No data source cleared",
    "Daily check. Empty cells were left empty.",
    "AllSides",
    "CC BY-NC",
    "news cycle",
  ];
  const files = [...(await walk("src/components")), ...(await walk("src/routes"))];
  const hits = [];
  for (const file of files) {
    if (!file.endsWith(".tsx")) continue;
    const text = await readFile(file, "utf8");
    for (const phrase of banned) {
      if (text.includes(phrase)) hits.push(`${file} contains ${phrase}`);
    }
  }
  assert.deepEqual(hits, []);
});

async function walk(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await walk(path)));
    else found.push(path);
  }
  return found;
}
