import { indicatorByCode } from "@/lib/gpi/model";
import type { SeriesIndexRow } from "@/lib/gpi/reports";

export function SeriesIndex({ rows }: { rows: SeriesIndexRow[] }) {
  return (
    <section className="series-index" aria-label="Data index">
      <h2>Data index</h2>
      <p className="fine">
        Tables already on file. A day's topic can add another. Historical rows are annual. From the day a topic is recorded, checks are daily. A later pass appends or corrects. It does not delete.
      </p>
      {rows.length === 0 && <p className="fine">No series index is stored yet.</p>}
      <ul>
        {rows.map((row) => {
          const name = indicatorByCode(row.code).short;
          return (
            <li key={row.code}>
              <a href={row.sourceUrl}>{name}</a>
              <span>
                {row.minYear}–{row.maxYear} · {row.countries} countries · {row.points.toLocaleString("en-US")} points
              </span>
              <span className="fine">{row.note}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
