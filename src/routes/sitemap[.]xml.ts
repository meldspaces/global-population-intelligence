import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/gpi/site";
import { pageHref } from "@/lib/gpi/url-state";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { getSql } = await import("@/lib/db");
        const sql = await getSql();
        const rows = await sql<{ slug: string; as_of: string }>`
          select slug, as_of from reports order by priority desc
        `;
        const places = await sql<{ day: string; slug: string; iso: string }>`
          select observed_on::text as day, report_slug as slug, focus_iso as iso
          from topic_context
          where focus_iso is not null
          order by observed_on, report_slug
        `;
        const urls = [
          { loc: `${SITE_URL}/`, lastmod: rows[0]?.as_of ?? "2026-11-29" },
          ...rows.map((row) => ({
            loc: `${SITE_URL}${pageHref({ topic: row.slug, date: String(row.as_of).slice(0, 4) })}`,
            lastmod: String(row.as_of).slice(0, 10),
          })),
          ...places.map((row) => ({
            loc: `${SITE_URL}${pageHref({
              date: String(row.day).slice(0, 10),
              topic: row.slug,
              country: row.iso,
            })}`,
            lastmod: String(row.day).slice(0, 10),
          })),
        ];
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url><loc>${url.loc.replaceAll("&", "&amp;")}</loc><lastmod>${url.lastmod}</lastmod></url>`,
  )
  .join("\n")}
</urlset>
`;
        return new Response(body, {
          headers: { "content-type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});
