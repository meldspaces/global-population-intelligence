import { createFileRoute } from "@tanstack/react-router";
import { countryByCode, indicatorByCode, trendRows } from "@/lib/gpi/model";
import { humanDate, publicSentence } from "@/lib/gpi/public-copy";
import { compareList, parsePageSearch } from "../../../scripts/page-url.mjs";
import { renderOgPng } from "../../../scripts/og-image.mjs";

function slugLabel(slug: string | undefined) {
  if (!slug) return "";
  return slug
    .split("-")
    .filter((word) => word.length > 1)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function linePoints(code: string, iso: string) {
  return trendRows(code, [iso])
    .map((row) => ({ year: row.year, value: row[iso] }))
    .filter((point): point is { year: number; value: number } => typeof point.value === "number")
    .slice(-48);
}

export const Route = createFileRoute("/api/og")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const search = parsePageSearch(Object.fromEntries(new URL(request.url).searchParams));
        const series = search.series || "population";
        const extras = compareList(search.compare, series);
        const codes = [series, ...extras].slice(0, 5);
        const countries = (search.country ? search.country.split(",") : ["USA"]).slice(0, 5);
        const lines = [];
        for (const code of codes) {
          let indicator;
          try {
            indicator = indicatorByCode(code);
          } catch {
            continue;
          }
          for (const iso of countries) {
            const points = linePoints(code, iso);
            if (!points.length) continue;
            const place = (countryByCode(iso)?.name ?? iso).replace("Russian Federation", "Russia").replace("United States", "US");
            const seriesName = indicator.short.replace("Refugees by asylum", "Refugees").replace("Refugees by origin", "Refugee origin");
            lines.push({ name: `${place} ${seriesName}`, points });
            if (lines.length >= 4) break;
          }
          if (lines.length >= 4) break;
        }
        const seriesLabel = codes
          .map((code) => {
            try {
              return indicatorByCode(code).short;
            } catch {
              return "";
            }
          })
          .filter(Boolean)
          .join(", ");
        const title = slugLabel(search.topic) || seriesLabel || "Global Population Intelligence";
        const dateLabel = search.date ? humanDate(search.date) : "";
        let summary = "";
        if (search.topic) {
          try {
            const { getSql } = await import("@/lib/db");
            const sql = await getSql();
            const rows = await sql<{ summary: string }>`
              select summary from interest_findings
              where report_slug = ${search.topic}
              order by observed_on desc
              limit 1
            `;
            summary = rows[0]?.summary ?? "";
          } catch {
            summary = "";
          }
        }
        const description =
          publicSentence(summary) ||
          publicSentence(seriesLabel ? `${seriesLabel} for the selected countries. Source: the published series on file.` : "") ||
          "Country-year evidence for the day's news.";
        const png = renderOgPng({ title, description, dateLabel, lines });
        return new Response(png, {
          headers: {
            "content-type": "image/png",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
