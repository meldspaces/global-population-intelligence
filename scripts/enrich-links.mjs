#!/usr/bin/env node
/**
 * Cache citation metadata. A dead URL is marked link_status = dead and stays in the table.
 * Each run checks a bounded batch so the pass stays short.
 */
import pg from "pg";

const limit = Number(process.env.GPI_LINK_BATCH || 40);
const rounds = Number(process.env.GPI_LINK_ROUNDS || 12);
if (!process.env.DATABASE_URL) {
  console.log("[links] DATABASE_URL not set — skipping.");
  process.exit(0);
}

function meta(html, name) {
  const property = html.match(new RegExp(`<meta[^>]+property=["']${name}["'][^>]+content=["']([^"']+)`, "i"));
  const contentFirst = html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${name}["']`, "i"));
  return property?.[1] || contentFirst?.[1] || null;
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  let live = 0;
  let dead = 0;
  let checked = 0;
  for (let round = 0; round < rounds; round += 1) {
  const rows = await client.query(
    `select id, url from report_links
     where checked_at is null and coalesce(link_status, 'unchecked') <> 'dead'
     order by relevance desc, id
     limit $1`,
    [limit],
  );
  if (!rows.rows.length) break;
  for (const row of rows.rows) {
    let status = "dead";
    let ogImage = null;
    let summary = null;
    let favicon = null;
    try {
      const response = await fetch(row.url, {
        redirect: "follow",
        signal: AbortSignal.timeout(8000),
        headers: { "user-agent": "gpi-link-check" },
      });
      if (response.ok) {
        status = "live";
        const type = response.headers.get("content-type") || "";
        if (type.includes("html")) {
          const html = (await response.text()).slice(0, 80_000);
          ogImage = meta(html, "og:image");
          summary = meta(html, "og:description");
          const icon = html.match(/<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]+href=["']([^"']+)/i);
          if (icon?.[1]) {
            favicon = new URL(icon[1], response.url).toString();
          }
        }
        live += 1;
      } else dead += 1;
    } catch {
      dead += 1;
    }
    await client.query(
      `update report_links
       set link_status = $2, og_image = coalesce($3, og_image), favicon_url = coalesce($4, favicon_url),
           summary = coalesce($5, summary), checked_at = now()
       where id = $1`,
      [row.id, status, ogImage, favicon, summary],
    );
    checked += 1;
  }
  console.log(`[links] round ${round + 1} checked ${rows.rows.length}`);
  }
  console.log(`[links] checked ${checked}, live ${live}, dead ${dead}`);
} finally {
  await client.end();
}
