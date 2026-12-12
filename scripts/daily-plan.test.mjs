import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildRunReport,
  newYorkDay,
  parseIntegrity,
  parseMaintain,
  selectTopics,
  suggestImprovements,
} from "./daily-plan.mjs";

test("topic selection is capped, deduped, and stable", () => {
  const findings = [
    { slug: "b", priority: 10, topic: "Beta", channel: "press" },
    { slug: "a", priority: 90, topic: "Alpha", channel: "social" },
    { slug: "a", priority: 40, topic: "Alpha low", channel: "press" },
    { slug: "c", priority: 90, topic: "Gamma", channel: "press" },
  ];
  const once = selectTopics(findings);
  const twice = selectTopics(findings);
  assert.deepEqual(twice, once);
  assert.deepEqual(
    once.selected.map((row) => row.slug),
    ["a", "c", "b"],
  );
  assert.equal(once.selected[0].priority, 90);
  assert.equal(once.selected[0].topic, "Alpha");
  assert.equal(once.shortfall, 2);
  assert.equal(once.omitted, 0);

  const many = Array.from({ length: 12 }, (_, index) => ({
    slug: `t${String(index).padStart(2, "0")}`,
    priority: index,
    topic: `Topic ${index}`,
  }));
  const capped = selectTopics(many);
  assert.equal(capped.selected.length, 10);
  assert.equal(capped.omitted, 2);
  assert.equal(capped.shortfall, 0);
  assert.equal(capped.selected[0].slug, "t11");
});

test("the daily rail spreads regions and themes", () => {
  const findings = [
    { slug: "us-fertility-1", priority: 100, topic: "US fertility drop", focusIso: "USA" },
    { slug: "us-fertility-2", priority: 99, topic: "US birth rates", focusIso: "USA" },
    { slug: "us-fertility-3", priority: 98, topic: "US fertility treatment", focusIso: "USA" },
    { slug: "sudan-conflict", priority: 40, topic: "Sudan conflict", focusIso: "SDN" },
    { slug: "bolivia-heat", priority: 30, topic: "Record heat Bolivia", focusIso: "BOL" },
    { slug: "india-diaspora", priority: 20, topic: "India diaspora", focusIso: "IND" },
  ];
  const selected = selectTopics(findings).selected.map((row) => row.slug);
  assert.ok(selected.includes("sudan-conflict"));
  assert.ok(selected.includes("bolivia-heat"));
  assert.ok(selected.includes("india-diaspora"));
  assert.ok(selected.filter((slug) => slug.startsWith("us-fertility")).length <= 2);
  const regions = new Set(selectTopics(findings).selected.map((row) => row.region));
  const themes = new Set(selectTopics(findings).selected.map((row) => row.theme));
  assert.ok(regions.size >= 3);
  assert.ok(themes.size >= 3);
});

test("suggestions name the next source or ETL step", () => {
  const lines = suggestImprovements({
    corrupt: 1,
    conflicts: ["CONFLICT unknown series demo 2026-12-07"],
    shortfall: 2,
    missingFocus: 1,
    unaligned: 3,
    gaps: ["calorie_supply PSE", "temperature_anomaly 2026"],
  });
  assert.equal(lines.length, 6);
  assert.match(lines[0], /conflicting cell/);
  assert.match(lines.at(-1), /calorie_supply PSE/);
  assert.deepEqual(suggestImprovements({}), [
    "No mechanical gap this pass. The next useful change is one newly published year, or one open gap that now has a real table.",
  ]);
});

test("run report repeats cleanly and records failures", () => {
  const selection = selectTopics([
    { slug: "aging", priority: 9, topic: "Aging", channel: "press" },
  ]);
  const report = buildRunReport({
    day: "2026-12-07",
    selection,
    maintainAdded: 0,
    snapshots: 0,
    validationFailures: [],
    suggestions: suggestImprovements({ shortfall: 4 }),
    database: true,
  });
  const again = buildRunReport({
    day: "2026-12-07",
    selection,
    maintainAdded: 0,
    snapshots: 0,
    validationFailures: [],
    suggestions: suggestImprovements({ shortfall: 4 }),
    database: true,
  });
  assert.deepEqual(again, report);
  assert.match(report.pipelineNote, /Validation failures: none/);
  assert.match(report.pipelineNote, /Suggested next improvement:/);
  assert.ok(Array.isArray(report.cycle.dbChanges));
  assert.ok(Array.isArray(report.cycle.bugfixes));
  assert.deepEqual(report.cycle.uiAdjustments, []);
  assert.ok(Array.isArray(report.cycle.sources));
  assert.ok(Array.isArray(report.cycle.refreshed));
  assert.match(report.changes, /Aging/);
  assert.equal(report.topics.length, 1);
});

test("log parsers read the maintain and integrity lines", () => {
  assert.equal(parseMaintain("[maintain] snapshots added: 4\n"), 4);
  assert.equal(parseMaintain("nothing"), 0);
  const parsed = parseIntegrity(
    "[integrity] file 13 series, 10 cells, corrupt 2\nCONFLICT bad cell homicide USA 2020\n[integrity] warehouse reports 1, days 1, snapshots 99, gaps 1\n[integrity] fixed map 0, story country 0, chart 0, unaligned 0, snapshots 3, gaps logged 1\n",
  );
  assert.equal(parsed.corrupt, 2);
  assert.equal(parsed.snapshots, 3);
  assert.deepEqual(parsed.conflicts, ["CONFLICT bad cell homicide USA 2020"]);
});

test("a stored region is what the rail reads", () => {
  const picked = selectTopics([
    { slug: "ukraine-war", priority: 90, topic: "Ukraine war", region: "asia", theme: "health" },
    { slug: "plain", priority: 10, topic: "Plain note" },
  ]);
  assert.equal(picked.selected[0].region, "asia");
  assert.equal(picked.selected[0].theme, "health");
  assert.equal(picked.selected[1].region, "unspecified");
});

test("New York day is a calendar date", () => {
  const day = newYorkDay(new Date("2026-12-07T15:00:00.000Z"));
  assert.equal(day, "2026-12-07");
});
