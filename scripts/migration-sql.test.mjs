import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");

test("SQL migrations do not use backslash-escaped quotes", async () => {
  const names = (await readdir(migrationsDir)).filter((name) => name.endsWith(".sql"));
  assert.ok(names.includes("0027_dec7_smoke.sql"));
  const offenders = [];
  for (const name of names) {
    const text = await readFile(join(migrationsDir, name), "utf8");
    if (text.includes("\\'")) offenders.push(name);
  }
  assert.deepEqual(offenders, []);
});
