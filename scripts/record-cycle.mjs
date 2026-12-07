#!/usr/bin/env node
/** Record the assistant's half of a daily cycle onto run_reports.cycle_report. */
import pg from "pg";

function arg(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : null;
}

const day = arg("--date");
if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? "")) {
  console.error("Usage: node scripts/record-cycle.mjs --date YYYY-MM-DD [--ui text] [--sources text] [--bugs text] [--db text]");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is unset");
  process.exit(1);
}

const ui = arg("--ui");
const sources = arg("--sources");
const bugs = arg("--bugs");
const db = arg("--db");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const current = await client.query(`select cycle_report from run_reports where observed_on = $1::date`, [day]);
const cycle = current.rows[0]?.cycle_report ?? {
  dbChanges: [],
  bugfixes: [],
  uiAdjustments: [],
  sources: [],
  refreshed: [],
};
if (ui) cycle.uiAdjustments = [ui];
if (sources) cycle.sources = [sources];
if (bugs) cycle.bugfixes = [bugs];
if (db) cycle.dbChanges = [db];
await client.query(
  `insert into run_reports (observed_on, sources_added, changes, bugfixes, gaps, ui_adjustments, cycle_report)
   values ($1::date, $2, $3, $4, '', $5, $6::jsonb)
   on conflict (observed_on) do update set
     ui_adjustments = coalesce($5, run_reports.ui_adjustments),
     cycle_report = $6::jsonb`,
  [day, sources ?? "", db ?? "", bugs ?? "", ui, JSON.stringify(cycle)],
);
await client.end();
console.log(`cycle recorded ${day}`);
