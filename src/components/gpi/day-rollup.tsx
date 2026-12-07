import { Link } from "@tanstack/react-router";
import type { ReportCard } from "@/lib/gpi/reports";
import { humanDate, publicSentence } from "@/lib/gpi/public-copy";
import { pageHref } from "@/lib/gpi/url-state";

function compact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (abs >= 10_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return value.toLocaleString("en-US");
}

export function DayRollup({
  day,
  reports,
  countriesNamed,
  sources,
  news,
  engagement,
}: {
  day: string | null;
  reports: ReportCard[];
  countriesNamed: number;
  sources: number;
  news: number;
  engagement: number;
}) {
  const lead = reports[0];
  const when = day ? humanDate(day) : "";

  return (
    <section className="series-index day-rollup" aria-label="This day">
      <h2>{when || "This day"}</h2>
      <div className="rollup-grid">
        <div>
          <strong>{reports.length}</strong>
          <span>Topics</span>
        </div>
        <div>
          <strong>{countriesNamed}</strong>
          <span>Countries</span>
        </div>
        <div>
          <strong>{sources}</strong>
          <span>Sources cited</span>
        </div>
        <div>
          <strong>{news}</strong>
          <span>News stories</span>
        </div>
        <div>
          <strong>{compact(engagement)}</strong>
          <span>X engagement</span>
        </div>
      </div>
      {lead && day ? (
        <p className="finding">
          Top interest: <Link to={pageHref({ date: day, topic: lead.slug })} resetScroll={false}>{publicSentence(lead.title) ?? lead.title}</Link>
        </p>
      ) : (
        <p className="fine">No available data</p>
      )}
    </section>
  );
}
