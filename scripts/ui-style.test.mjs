import assert from "node:assert/strict";
import { test } from "node:test";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

test("pages do not use inline style attributes", async () => {
  const files = [...(await walk("src/components")), ...(await walk("src/routes"))];
  const hits = [];
  for (const file of files) {
    if (!file.endsWith(".tsx")) continue;
    const text = await readFile(file, "utf8");
    if (text.includes("style=") || text.includes("style={")) hits.push(file);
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
