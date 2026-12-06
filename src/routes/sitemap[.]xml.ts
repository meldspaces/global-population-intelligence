import { createFileRoute } from "@tanstack/react-router";
import { COMPILED_AT, COUNTRIES } from "@/lib/gpi/model";
import { SITE_URL } from "@/lib/gpi/site";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { getSql } = await import("@/lib/db");
        const sql = await getSql();
        const rows = await sql<{ slug: string; as_of: string }>`
          select slug, as_of from reports order by priority desc
        `;
        const days = await sql<{ day: string; slug: string }>`
          select observed_on::text as day, report_slug as slug
          from topic_trends
          order by observed_on, report_slug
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
            loc: `${SITE_URL}/reports/${row.slug}`,
            lastmod: String(row.as_of).slice(0, 10),
          })),
          ...days.map((row) => ({
            loc: `${SITE_URL}/days/${String(row.day).slice(0, 10)}/${row.slug}`,
            lastmod: String(row.day).slice(0, 10),
          })),
          ...places.map((row) => ({
            loc: `${SITE_URL}/days/${String(row.day).slice(0, 10)}/${row.slug}/${row.iso}`,
            lastmod: String(row.day).slice(0, 10),
          })),
          ...COUNTRIES.map((country) => ({
            loc: `${SITE_URL}/countries/${country.iso3}`,
            lastmod: COMPILED_AT,
          })),
          ...["population", "life_expectancy"].flatMap((series) =>
            COUNTRIES.map((country) => ({
              loc: `${SITE_URL}/countries/${country.iso3}/${series}`,
              lastmod: COMPILED_AT,
            })),
          ),
        ];
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url><loc>${url.loc}</loc><lastmod>${url.lastmod}</lastmod></url>`,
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
