import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";
import type { TrendChartProps } from "@/components/gpi/trend-chart";
import {
  countryByCode,
  defaultYear,
  formatDelta,
  formatWithUnit,
  indicatorByCode,
  sourcesForCountry,
} from "@/lib/gpi/model";

export function CountryData({ iso, series }: { iso: string; series?: string }) {
  const navigate = useNavigate();
  const country = countryByCode(iso);
  const rows = sourcesForCountry(iso);
  const published = rows.filter((row) => row.latestYear != null);
  const missing = rows.filter((row) => row.latestYear == null);
  const categories = [...new Set(published.map((row) => row.category))];
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [Chart, setChart] = useState<ComponentType<TrendChartProps> | null>(null);
  const needle = query.trim().toLowerCase();
  const visible = published.filter((row) => {
    if (category !== "all" && row.category !== category) return false;
    if (!needle) return true;
    return row.short.toLowerCase().includes(needle) || row.code.includes(needle);
  });
  const selected = series && published.some((row) => row.code === series) ? series : "";

  useEffect(() => {
    if (!selected) return;
    let live = true;
    void import("@/components/gpi/trend-chart").then((mod) => {
      if (live) setChart(() => mod.TrendChart);
    });
    return () => {
      live = false;
    };
  }, [selected]);

  const indicator = selected ? indicatorByCode(selected) : null;

  return (
    <main className="report-page country-data">
      <p className="kicker">Country statistics</p>
      <h1>
        {country?.name} ({iso})
      </h1>
      <p className="lede">
        Every published table that has a row for {country?.name}. Filter by subject. A table with no row is listed below and is not estimated.
      </p>
      <p className="fine">
        <Link to="/" search={{ day: undefined }}>
          Today's topics
        </Link>
        {indicator ? (
          <>
            {" · "}
            <Link to="/countries/$iso" params={{ iso }}>
              All statistics
            </Link>
          </>
        ) : null}
      </p>
      <div className="chip-row" role="group" aria-label="Subject">
        <button type="button" className="chip" aria-pressed={category === "all"} onClick={() => setCategory("all")}>
          All
        </button>
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className="chip"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <label className="finder">
        <span>Statistic</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter by name" />
      </label>
      <div className="stat-grid">
        {visible.map((row) => {
          const item = indicatorByCode(row.code);
          const prior =
            row.priorYear != null && row.priorValue != null ? { year: row.priorYear, value: row.priorValue } : null;
          return (
            <Link
              key={row.code}
              to="/countries/$iso/$series"
              params={{ iso, series: row.code }}
              className={`stat-card${selected === row.code ? " is-active" : ""}`}
              aria-current={selected === row.code ? "page" : undefined}
            >
              <span className="report-kicker">{row.category}</span>
              <strong>{row.short}</strong>
              <span className="stat-value">{formatWithUnit(row.latestValue ?? 0, item)}</span>
              <span className="report-meta">
                {row.latestYear}
                {prior && row.latestValue != null ? ` · ${formatDelta(row.latestValue, prior)}` : ""}
              </span>
            </Link>
          );
        })}
      </div>
      {visible.length === 0 && <p className="fine">No published table matches that filter.</p>}
      {indicator && (
        <section className="panel" aria-label="Chart">
          <div className="panel-head">
            <h2>
              {indicator.short}, {country?.name}
            </h2>
            <p>
              {indicator.name}. {indicator.source}. Annual figures stay labeled with their year.
            </p>
          </div>
          {Chart ? (
            <Chart
              mode="trend"
              code={indicator.code}
              compare={null}
              year={defaultYear(indicator.code)}
              focus={iso}
              pins={[iso]}
              log={false}
              onSelect={(next) => {
                if (!countryByCode(next)) return;
                void navigate({
                  to: "/countries/$iso/$series",
                  params: { iso: next, series: indicator.code },
                });
              }}
            />
          ) : (
            <p className="fine">Preparing the chart.</p>
          )}
        </section>
      )}
      {missing.length > 0 && category === "all" && !needle && (
        <p className="fine">
          Not published for {country?.name}: {missing.map((row) => row.short).join(", ")}.
        </p>
      )}
    </main>
  );
}
