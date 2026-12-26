#!/usr/bin/env node
/** Coverage of the shipped country-year file and of X interest days on the data branch. */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { listDataFiles } from "./fetch-data-branch.mjs";
import { auditInterestDays, auditWarehouse } from "./coverage-rules.mjs";
import { newYorkDay } from "./daily-plan.mjs";
import { mergeAddedSeries } from "./merge-series.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const warehouse = JSON.parse(await readFile(join(root, "src/lib/gpi/warehouse.json"), "utf8"));
const drugs = JSON.parse(await readFile(join(root, "src/lib/gpi/drugs.json"), "utf8"));
const urban = JSON.parse(await readFile(join(root, "src/lib/gpi/urban.json"), "utf8"));
const demographics = JSON.parse(await readFile(join(root, "src/lib/gpi/demographics.json"), "utf8"));
const migrantStock = JSON.parse(await readFile(join(root, "src/lib/gpi/migrant-stock.json"), "utf8"));
const idp = JSON.parse(await readFile(join(root, "src/lib/gpi/idp.json"), "utf8"));
const additions = JSON.parse(await readFile(join(root, "src/lib/gpi/published-additions.json"), "utf8"));
warehouse.indicators = [...warehouse.indicators, ...drugs.indicators, ...urban.indicators, ...demographics.indicators, ...migrantStock.indicators, ...idp.indicators, ...(additions.indicators ?? [])];
warehouse.series = mergeAddedSeries(
  { ...warehouse.series, ...drugs.series, ...urban.series, ...demographics.series, ...migrantStock.series, ...idp.series },
  additions.series,
);
const today = newYorkDay();
const annual = auditWarehouse(warehouse);

let interestDays = [];
try {
  const files = await listDataFiles("interest");
  interestDays = files.map((file) => file.name.replace(/\.json$/, "")).filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day));
} catch (error) {
  interestDays = [];
  console.error(`[coverage] interest list skipped: ${error instanceof Error ? error.message : String(error)}`);
}

const daily = auditInterestDays(interestDays, today);
const report = {
  today,
  invalid: annual.invalid,
  annual,
  interest: {
    ...daily,
    missing: daily.missing.slice(0, 12),
    missingCount: daily.missing.length,
    note: "Conflict, disasters, and earthquakes in this warehouse are annual publications. Daily death cells are not invented. News topics and X posts are the daily rows.",
  },
};
console.log(`[coverage] invalid ${annual.invalid} interest-days ${daily.covered}/${daily.days} december ${daily.decemberCovered}/${daily.decemberDays}`);
console.log("--- coverage ---");
console.log(JSON.stringify(report));
console.log("--- end coverage ---");
process.exit(annual.invalid > 0 ? 1 : 0);
