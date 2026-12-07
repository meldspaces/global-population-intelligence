import { indicatorByCode } from "@/lib/gpi/model";
import { publicSentence } from "@/lib/gpi/public-copy";
import type { SeriesIndexRow } from "@/lib/gpi/reports";

export function SeriesIndex({ rows }: { rows: SeriesIndexRow[] }) {
  return (
    <section className="series-index" aria-label="Data index">
      <h2>Data index</h2>
      <p className="fine">Published country-year tables.</p>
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
              {publicSentence(row.note) && <span className="fine">{publicSentence(row.note)}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
