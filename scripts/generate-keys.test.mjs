import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { generateKeys } from "./generate-keys.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("missing keys are generated from stored values and the rest are logged", async () => {
  const names = (await readdir(join(root, "migrations"))).filter((name) => name.endsWith(".sql")).sort();
  const db = new PGlite();
  await db.waitReady;
  for (const name of names) await db.exec(await readFile(join(root, "migrations", name), "utf8"));

  await db.exec(`
    create table extra_fact (
      id integer primary key,
      observed_on date,
      country text,
      topic text,
      note text
    );
    insert into extra_fact (id, observed_on, country, topic, note) values
      (1, date '2026-12-07', 'US', 'ukraine-battle-deaths', 'Kyiv was named.'),
      (2, date '2026-11-28', '', 'not-a-real-topic', 'No country is named here.'),
      (3, date '2026-12-01', 'USA', 'United States', 'The United States published a figure.');
  `);

  const report = await generateKeys(db);
  const extra = report.find((row) => row.table === "public.extra_fact");
  assert.ok(extra);
  assert.ok(extra.generatedDate >= 3);
  assert.ok(extra.generatedCountry >= 2);
  assert.ok(extra.generatedTopic >= 1);

  const rows = await db.query(`select id, date_key, country_code, topic_slug from extra_fact order by id`);
  assert.equal(rows.rows[0].date_key, "D:2026-12-07");
  assert.equal(rows.rows[0].country_code, "USA");
  assert.equal(rows.rows[0].topic_slug, "ukraine-battle-deaths");
  assert.equal(rows.rows[1].date_key, "D:2026-11-28");
  assert.equal(rows.rows[1].country_code, null);
  assert.equal(rows.rows[1].topic_slug, null);
  assert.equal(rows.rows[2].country_code, "USA");

  const gaps = await db.query(
    `select row_key, key_name from key_gaps where table_name = 'extra_fact' order by key_name`,
  );
  assert.ok(gaps.rows.some((row) => row.row_key === "2" && row.key_name === "country_code"));
  assert.ok(gaps.rows.some((row) => row.row_key === "2" && row.key_name === "topic_slug"));
  assert.equal(gaps.rows.some((row) => row.row_key === "1"), false);

  const seriesGaps = await db.query(
    `select count(*)::int as n from key_gaps where table_name = 'series_gaps' and key_name = 'country_code'`,
  );
  assert.ok(seriesGaps.rows[0].n >= 1);

  const again = await generateKeys(db);
  const extraAgain = again.find((row) => row.table === "public.extra_fact");
  assert.equal(extraAgain.generatedDate, 0);
  assert.equal(extraAgain.generatedCountry, 0);
  assert.equal(extraAgain.generatedTopic, 0);
  await db.close();
});
