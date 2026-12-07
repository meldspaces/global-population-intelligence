#!/usr/bin/env node
/** Idempotent per-day pass. Does not create topics. Flags days that still need X interest. */
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function arg(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : null;
}

function daysFrom(start, end) {
  const dates = [];
  const cursor = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (cursor <= last) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

const start = arg("--from") ?? "2026-12-01";
const end = arg("--to") ?? "2026-12-07";
const dates = daysFrom(start, end);
const results = [];

for (const date of dates) {
  const child = spawn(process.execPath, [join(root, "scripts/daily-pipeline.mjs"), "--date", date, "--backfill"], {
    cwd: root,
    env: process.env,
  });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => {
    stdout += chunk;
  });
  child.stderr.on("data", (chunk) => {
    stderr += chunk;
  });
  const code = await new Promise((resolve) => child.on("close", resolve));
  const report = stdout.split("--- daily report ---")[1]?.split("--- end daily report ---")[0] ?? "";
  let parsed = null;
  try {
    parsed = JSON.parse(report.trim());
  } catch {
    parsed = null;
  }
  results.push({
    date,
    code,
    topics: parsed?.topics?.length ?? null,
    briefs: parsed?.briefs ?? null,
    interest: parsed?.interest?.stored ? "ready" : "pending_x",
    ok: code === 0,
    error: code === 0 ? null : stderr.slice(-400),
  });
  console.log(`${date} ${code === 0 ? "ok" : "fail"} topics ${results.at(-1).topics ?? "?"} interest ${results.at(-1).interest}`);
}

console.log("--- backfill ---");
console.log(JSON.stringify(results, null, 2));
console.log("--- end backfill ---");
process.exit(results.some((row) => !row.ok) ? 1 : 0);
