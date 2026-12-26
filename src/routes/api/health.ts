import { createFileRoute } from "@tanstack/react-router";
import warehouse from "@/lib/gpi/warehouse.json" with { type: "json" };
import drugs from "@/lib/gpi/drugs.json" with { type: "json" };
import urban from "@/lib/gpi/urban.json" with { type: "json" };
import demographics from "@/lib/gpi/demographics.json" with { type: "json" };
import migrantStock from "@/lib/gpi/migrant-stock.json" with { type: "json" };
import idp from "@/lib/gpi/idp.json" with { type: "json" };
import additions from "@/lib/gpi/published-additions.json" with { type: "json" };
import { auditWarehouse } from "../../../scripts/coverage-rules.mjs";
import { mergeAddedSeries } from "../../../scripts/merge-series.mjs";

const published = {
  ...warehouse,
  series: mergeAddedSeries(
    {
      ...warehouse.series,
      ...drugs.series,
      ...urban.series,
      ...demographics.series,
      ...migrantStock.series,
      ...idp.series,
    },
    additions.series,
  ),
};

const coverage = auditWarehouse(published).series.map((row) => ({
  code: row.code,
  publisher: row.publisher,
  yearsCovered: row.yearsCovered,
  yearsInWindow: row.yearsInWindow,
  missingYears: row.missingYears,
  latestYear: row.latestYear,
  invalid: row.invalid,
  historicalBeforeModern: row.historicalBeforeModern,
  projectionYears: row.projectionYears,
  daily: row.daily,
}));

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () =>
        Response.json({
          status: "ok",
          service: "global-population-intelligence",
          time: new Date().toISOString(),
          coverage,
        }),
    },
  },
});
