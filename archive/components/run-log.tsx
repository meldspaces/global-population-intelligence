import type { RunReport } from "@/lib/gpi/reports";

export function RunLog({ rows }: { rows: RunReport[] }) {
  return (
    <section className="series-index" aria-label="Daily runs">
      <h2>Daily runs</h2>
      <p className="fine">One report for each pass: sources added, what changed, bug fixes, and gaps still open.</p>
      {rows.length === 0 && <p className="fine">No daily run is stored yet.</p>}
      <ul>
        {rows.map((row) => (
          <li key={row.day}>
            <span>{formatDay(row.day)}</span>
            <span>Sources. {row.sources}</span>
            <span>Changes. {row.changes}</span>
            <span>Bug fixes. {row.bugfixes}</span>
            <span className="fine">Gaps. {row.gaps}</span>
            {row.pipelineNote && <span className="fine pipeline-note">Pipeline. {row.pipelineNote}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function formatDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, (month ?? 1) - 1, date ?? 1)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
