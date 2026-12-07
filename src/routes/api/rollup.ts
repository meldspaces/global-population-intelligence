import { createFileRoute } from "@tanstack/react-router";
import { listRuns, listSeriesIndex, listTopicDay } from "@/lib/gpi/reports";

export const Route = createFileRoute("/api/rollup")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const requested = new URL(request.url).searchParams.get("day");
        if (requested && !/^\d{4}-\d{2}-\d{2}$/.test(requested)) {
          return Response.json({ error: "bad_day" }, { status: 400 });
        }
        try {
          const topics = await listTopicDay({ data: requested });
          const [index, runs] = await Promise.all([listSeriesIndex(), listRuns()]);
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
          });
        } catch (error) {
          console.error("[rollup]", error);
          return Response.json({ error: "warehouse_unavailable" }, { status: 503 });
        }
      },
    },
  },
});
