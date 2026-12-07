import { Link } from "@tanstack/react-router";
import type { ReportCard, RunReport } from "@/lib/gpi/reports";
import { pageHref } from "@/lib/gpi/url-state";

export function DayRollup({
  day,
  reports,
  seriesCount,
  run,
  country,
}: {
  day: string | null;
  reports: ReportCard[];
  seriesCount: number;
  run: RunReport | undefined;
  country?: string;
}) {
  const countries = new Set(reports.map((report) => report.focusIso).filter(Boolean));
  const linked = reports.filter((report) => report.contextAligned === true).length;
  const contextOnly = reports.filter((report) => report.contextAligned === false).length;
  const thin = reports.filter((report) => report.evidence < 60).length;
  const lead = reports[0];

  return (
    <section className="series-index day-rollup" aria-label="Day rollup">
      <h2>This day</h2>
      <p className="fine">
        {day
          ? `Figures for ${day} come from the topics stored that day and the tables already on file.`
          : "No day is recorded, so these figures stay at zero."}
      </p>
      <div className="rollup-grid">
        <div>
          <strong>{reports.length}</strong>
          <span>Topics</span>
        </div>
        <div>
          <strong>{countries.size}</strong>
          <span>Countries named</span>
        </div>
        <div>
          <strong>{linked}</strong>
          <span>Linked to a table</span>
        </div>
        <div>
          <strong>{contextOnly}</strong>
          <span>Context only</span>
        </div>
        <div>
          <strong>{seriesCount}</strong>
          <span>Tables on file</span>
        </div>
        <div>
          <strong>{thin}</strong>
          <span>Thin evidence</span>
        </div>
      </div>
      {lead && day ? (
        <p className="finding">
          <Link to={pageHref({ date: day, topic: lead.slug, ...(country ? { country } : {}) })}>{lead.title}</Link>{" "}
          {lead.findingSummary ?? lead.dek}
        </p>
      ) : (
        <p className="fine">No topic is stored for this day.</p>
      )}
      {run && (
        <p className="fine">
          Latest run {run.day}. {run.pipelineNote ?? run.gaps}
        </p>
      )}
    </section>
  );
}
