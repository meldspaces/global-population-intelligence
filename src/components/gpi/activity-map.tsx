import { useEffect, useState, type ComponentType } from "react";
import type { MapViewProps } from "@/components/gpi/map-view";
import { countryByCode } from "@/lib/gpi/model";
import type { ReportCard } from "@/lib/gpi/reports";

export function ActivityMap({ day, reports }: { day: string | null; reports: ReportCard[] }) {
  const [MapView, setMapView] = useState<ComponentType<MapViewProps> | null>(null);
  const [mapError, setMapError] = useState(false);
  const counts = new Map<string, number>();
  for (const report of reports) {
    if (!report.focusIso) continue;
    counts.set(report.focusIso, (counts.get(report.focusIso) ?? 0) + 1);
  }
  const activity = [...counts.entries()].map(([iso3, count]) => ({ iso3, count }));

  useEffect(() => {
    let live = true;
    void import("@/components/gpi/map-view")
      .then((mod) => {
        if (live) setMapView(() => mod.MapView);
      })
      .catch(() => {
        if (live) setMapError(true);
      });
    return () => {
      live = false;
    };
  }, []);

  return (
    <section className="series-index" aria-label="Story activity">
      <h2>Story activity</h2>
      <p className="fine">
        {day ? `Countries named on ${day}.` : "No day is recorded."} The shade is how many topics that day name the country. It moves with the date. It is not a statistic, and a past day is not rewritten.
      </p>
      {mapError ? (
        <div className="map-frame">
          <p className="map-fallback">The story map did not load. The country list below is still the day's count.</p>
        </div>
      ) : MapView ? (
        <MapView code="" year={2024} focus="" activity={activity} asOf={day} onSelect={() => undefined} />
      ) : (
        <div className="map-frame" aria-busy="true">
          <p className="map-fallback">Drawing the map…</p>
        </div>
      )}
      <ul>
        {activity.length === 0 && <li>No country was named.</li>}
        {activity
          .sort((a, b) => b.count - a.count || a.iso3.localeCompare(b.iso3))
          .map((row) => (
            <li key={row.iso3}>
              <span>{countryByCode(row.iso3)?.name ?? row.iso3}</span>
              <span className="fine">{row.count} topic{row.count === 1 ? "" : "s"}</span>
            </li>
          ))}
      </ul>
    </section>
  );
}
