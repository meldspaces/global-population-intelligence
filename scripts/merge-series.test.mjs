import assert from "node:assert/strict";
import test from "node:test";
import { SERIES_RULES, auditSeries } from "./coverage-rules.mjs";
import { mergeAddedSeries } from "./merge-series.mjs";

test("added cells do not replace a stored year", () => {
  const merged = mergeAddedSeries(
    { life_expectancy: { USA: [[2023, 79.3]] } },
    { life_expectancy: { USA: [[2023, 1, 1], [2024, 79.46, 1]] } },
  );
  assert.deepEqual(merged.life_expectancy.USA, [[2023, 79.3], [2024, 79.46, 1]]);
});

test("a published Vatican old-age ratio above 80 is valid", () => {
  const report = auditSeries(
    "old_age_dependency",
    { VAT: [[2014, 107.5472], [2023, 91.4634]] },
    SERIES_RULES,
  );
  assert.equal(report.invalid, 0);
});
