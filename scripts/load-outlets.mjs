#!/usr/bin/env node
/** Upsert the Wikidata outlet snapshot. Does not delete rows that leave the file. */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.log("[outlets] DATABASE_URL not set — skipping.");
  process.exit(0);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = JSON.parse(await readFile(join(root, "src/lib/gpi/outlets.json"), "utf8"));
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  let written = 0;
  for (const outlet of file.outlets) {
    const dateKey = outlet.retrievedOn >= "2026-11-01" ? `D:${outlet.retrievedOn}` : null;
    await client.query(
      `insert into dim_outlet
         (outlet_key, name, domain, wikidata_id, leaning, alignment_qid, alignment_label, source, source_url, retrieved_on, date_key)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::date, $11)
       on conflict (outlet_key) do update set
         name = excluded.name,
         wikidata_id = excluded.wikidata_id,
         leaning = excluded.leaning,
         alignment_qid = excluded.alignment_qid,
         alignment_label = excluded.alignment_label,
         source = excluded.source,
         source_url = excluded.source_url,
         retrieved_on = excluded.retrieved_on,
         date_key = excluded.date_key`,
      [
        outlet.domain,
        outlet.name,
        outlet.domain,
        outlet.wikidataId,
        outlet.leaning,
        outlet.alignmentQid,
        outlet.alignmentLabel,
        outlet.source,
        outlet.sourceUrl,
        outlet.retrievedOn,
        dateKey,
      ],
    );
    written += 1;
  }
  console.log(`[outlets] upserted ${written}`);
} finally {
  await client.end();
}
