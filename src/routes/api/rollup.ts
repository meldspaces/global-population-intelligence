import { createFileRoute } from "@tanstack/react-router";
import { listRuns, listSeriesIndex, listTopicDay } from "@/lib/gpi/reports";

async function warehouseAudit() {
  const empty = { duplicates: { topicDays: 0, slugs: 0 }, rows: [] as { phase: string; table: string; rows: number }[] };
  try {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const dupes = await sql<{ topic_days: number; slugs: number }>`
      select
        (select count(*)::int from (
          select 1 from interest_findings
          where report_slug is not null
          group by observed_on, report_slug
          having count(*) > 1
        ) topic_days) as topic_days,
        (select count(*)::int from (
          select 1 from reports group by slug having count(*) > 1
        ) slugs) as slugs
    `;
    const rows = await sql<{ phase: string; table_name: string; row_count: number }>`
      select phase, table_name, row_count::int as row_count
      from migration_audits
      where migration_name in ('0029_topic_identity', '0030_dimensions')
      order by id
    `;
    return {
      duplicates: {
        topicDays: Number(dupes[0]?.topic_days ?? 0),
        slugs: Number(dupes[0]?.slugs ?? 0),
      },
      rows: rows.map((row) => ({
        phase: String(row.phase),
        table: String(row.table_name),
        rows: Number(row.row_count),
      })),
    };
  } catch (error) {
    console.error("[rollup] audit", error);
    return empty;
  }
}

export const Route = createFileRoute("/api/rollup")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const params = new URL(request.url).searchParams;
        const requested = params.get("date") || params.get("day");
        if (requested && !/^\d{4}-\d{2}-\d{2}$/.test(requested)) {
          return Response.json({ error: "bad_day" }, { status: 400 });
        }
        try {
          const topics = await listTopicDay({ data: requested });
          const [index, runs, audit] = await Promise.all([
            listSeriesIndex(),
            listRuns(),
            warehouseAudit(),
          ]);
          const countries = new Set(
            topics.reports.map((item) => item.focusIso).filter((code): code is string => Boolean(code)),
          );
          const latest = runs[0] ?? null;
          return Response.json({
            day: topics.day,
            days: topics.days,
            topicCount: topics.reports.length,
            countryCount: countries.size,
            seriesOnFile: index.length,
            topics: topics.reports.map((item) => ({
              slug: item.slug,
              title: item.title,
              dek: item.dek,
              focusIso: item.focusIso ?? null,
              aligned: item.contextAligned,
              seriesCodes: item.seriesCodes,
              summary: item.findingSummary,
              evidence: item.evidence,
            })),
            series: index.map((item) => ({
              code: item.code,
              minYear: item.minYear,
              maxYear: item.maxYear,
              countries: item.countries,
              points: item.points,
              sourceUrl: item.sourceUrl,
            })),
            latestRun: latest
              ? {
                  day: latest.day,
                  sources: latest.sources,
                  changes: latest.changes,
                  bugfixes: latest.bugfixes,
                  gaps: latest.gaps,
                  pipelineNote: latest.pipelineNote,
                }
              : null,
            duplicates: audit.duplicates,
            migrationAudit: audit.rows,
          });
        } catch (error) {
          console.error("[rollup]", error);
          return Response.json({ error: "warehouse_unavailable" }, { status: 503 });
        }
      },
    },
  },
});
