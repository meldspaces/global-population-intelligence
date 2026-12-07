#!/usr/bin/env node
/**
 * Idempotent daily warehouse pass.
 *
 * Topic selection reads findings already stored for the America/New_York day.
 * It does not search the news and it does not invent a number.
 * Then: migrate, copy missing snapshots, validate, refresh rollups, write the run note.
 *
 * Safe to run twice. A second run inserts nothing that is already stored and
 * refreshes pipeline_note without replacing the research narrative.
 *
 *   npm run gpi:daily
 */
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import {
  buildRunReport,
  newYorkDay,
  parseIntegrity,
  parseMaintain,
  selectTopics,
  suggestImprovements,
} from "./daily-plan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function runNode(script) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [join(root, script)], {
      cwd: root,
      env: process.env,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      const text = String(chunk);
      stdout += text;
      process.stdout.write(text);
    });
    child.stderr.on("data", (chunk) => {
      const text = String(chunk);
      stderr += text;
      process.stderr.write(text);
    });
    child.on("close", (code) => resolve({ code: code ?? 1, stdout, stderr }));
  });
}

const day = newYorkDay();
const steps = [];
let failed = false;

async function step(name, script) {
  const result = await runNode(script);
  steps.push({ name, code: result.code });
  if (result.code !== 0) failed = true;
  return result;
}

const migrate = await step("migrate", "scripts/migrate.mjs");
let maintain = { code: 0, stdout: "", stderr: "" };
let integrity = { code: 0, stdout: "", stderr: "" };
if (migrate.code === 0) {
  maintain = await step("maintain", "scripts/server-maintain.mjs");
  integrity = await step("integrity", "scripts/warehouse-integrity.mjs");
}

const fileCheck = parseIntegrity(`${integrity.stdout}\n${integrity.stderr}`);
const maintainAdded = parseMaintain(`${maintain.stdout}\n${maintain.stderr}`);
const validationFailures = [...fileCheck.conflicts];
if (fileCheck.corrupt > 0 && validationFailures.length === 0) {
  validationFailures.push(`Warehouse file corrupt count ${fileCheck.corrupt}.`);
}
for (const item of steps) {
  if (item.code !== 0) validationFailures.push(`${item.name} exited ${item.code}.`);
}

let selection = selectTopics([]);
let missingFocus = 0;
let unaligned = 0;
let gaps = [];
const database = Boolean(process.env.DATABASE_URL);

if (database && migrate.code === 0) {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    const findings = await client.query(
      `select report_slug as slug, priority, topic, channel
       from interest_findings
       where observed_on = $1::date`,
      [day],
    );
    selection = selectTopics(findings.rows);
    const focus = await client.query(
      `select count(*)::int as n
       from topic_context
       where observed_on = $1::date and focus_iso is null`,
      [day],
    );
    const context = await client.query(
      `select count(*)::int as n
       from topic_context
       where observed_on = $1::date and aligned = false`,
      [day],
    );
    const openGaps = await client.query(
      `select distinct series_code || ' ' || iso3 as label
       from series_gaps
       where status = 'empty'
       order by 1
       limit 12`,
    );
    missingFocus = focus.rows[0]?.n ?? 0;
    unaligned = context.rows[0]?.n ?? 0;
    gaps = openGaps.rows.map((row) => row.label);
  } catch (error) {
    validationFailures.push(
      `Warehouse read failed: ${error instanceof Error ? error.message : String(error)}`,
    );
    failed = true;
  } finally {
    await client.end().catch(() => undefined);
  }
}

const suggestions = suggestImprovements({
  corrupt: fileCheck.corrupt,
  conflicts: fileCheck.conflicts,
  shortfall: database ? selection.shortfall : 0,
  missingFocus: database ? missingFocus : 0,
  unaligned: database ? unaligned : 0,
  gaps: database ? gaps : [],
});
if (!database) {
  suggestions.unshift("DATABASE_URL is unset. The pass checked the shipped file and wrote nothing.");
}

const report = buildRunReport({
  day,
  selection,
  maintainAdded,
  snapshots: fileCheck.snapshots,
  validationFailures,
  suggestions,
  database,
});

if (database && migrate.code === 0 && !validationFailures.some((line) => line.startsWith("Warehouse read failed"))) {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    await client.query(
      `insert into run_reports (observed_on, sources_added, changes, bugfixes, gaps, pipeline_note)
       values ($1::date, $2, $3, $4, $5, $6)
       on conflict (observed_on) do update set
         pipeline_note = excluded.pipeline_note`,
      [day, report.sources, report.changes, report.bugfixes, report.gaps, report.pipelineNote],
    );
    report.stored = true;
  } catch (error) {
    report.stored = false;
    validationFailures.push(
      `Run report was not stored: ${error instanceof Error ? error.message : String(error)}`,
    );
    failed = true;
    report.bugfixes = validationFailures.join(" ");
    report.ok = false;
  } finally {
    await client.end().catch(() => undefined);
  }
} else {
  report.stored = false;
}

report.steps = steps;
report.ok = !failed && fileCheck.corrupt === 0;

const reportDir = process.env.GPI_DAILY_REPORT_DIR;
if (reportDir) {
  await mkdir(reportDir, { recursive: true });
  await writeFile(join(reportDir, `${day}.json`), `${JSON.stringify(report, null, 2)}\n`);
}

console.log("--- daily report ---");
console.log(JSON.stringify(report, null, 2));
console.log("--- end daily report ---");

process.exit(report.ok ? 0 : 1);
