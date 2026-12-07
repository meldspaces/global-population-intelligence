import assert from "node:assert/strict";
import { test } from "node:test";
import { parseInterestFile } from "./interest-file.mjs";

test("an interest file keeps one row per topic", () => {
  const parsed = parseInterestFile(
    {
      date: "2026-12-07",
      signals: [
        {
          slug: "Aging-World-Dependency",
          posts: 40,
          engagements: 12000,
          terms: ["fertility"],
          sampleUrls: ["https://x.com/example/status/1", "notaurl"],
        },
      ],
    },
    "2026-12-07",
  );
  assert.equal(parsed.date, "2026-12-07");
  assert.equal(parsed.signals.length, 1);
  assert.equal(parsed.signals[0].slug, "aging-world-dependency");
  assert.equal(parsed.signals[0].score > 1, true);
  assert.deepEqual(parsed.signals[0].sampleUrls, ["https://x.com/example/status/1"]);
});
