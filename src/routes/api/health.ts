import { createFileRoute } from "@tanstack/react-router";
import warehouse from "@/lib/gpi/warehouse.json" with { type: "json" };
import { auditWarehouse } from "../../../scripts/coverage-rules.mjs";

const coverage = auditWarehouse(warehouse).series.map((row) => ({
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
