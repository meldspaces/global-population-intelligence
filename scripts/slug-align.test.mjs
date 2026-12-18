import assert from "node:assert/strict";
import test from "node:test";
import { slugMismatches } from "./slug-align.mjs";

test("a slug that is not on the day's news file is flagged", () => {
  const rows = slugMismatches({
    day: "2026-12-18",
    newsSlugs: ["ukraine-war", "gaza-conflict"],
    interestSlugs: ["ukraine-war", "hormuz-mines"],
    briefSlugs: ["gaza-conflict"],
  });
  assert.deepEqual(rows, [{ day: "2026-12-18", kind: "interest", slug: "hormuz-mines" }]);
});

test("a day with no news file is not scored as a mismatch", () => {
  assert.deepEqual(
    slugMismatches({ day: "2026-11-04", newsSlugs: [], interestSlugs: ["sudan-conflict"], briefSlugs: [] }),
    [],
  );
});
