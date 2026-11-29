import { indicatorByCode } from "@/lib/gpi/model";
import type { SeriesIndexRow } from "@/lib/gpi/reports";

export function SeriesIndex({ rows }: { rows: SeriesIndexRow[] }) {
  if (!rows.length) return null;
  return (
    <section className="series-index" aria-label="Data index">
      <h2>Data index</h2>
      <p className="fine">
        Every row is an annual series. The day's priority comes from the news cycle, not from these tables. A later check adds a row. It does not remove the earlier one.
      </p>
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
