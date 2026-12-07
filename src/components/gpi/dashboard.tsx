import { useEffect, useMemo, useState, type ComponentType } from "react";
import type { TrendChartProps } from "@/components/gpi/trend-chart";
import {
  coverageFor,
  countryByCode,
  countriesInYear,
  defaultYear,
  formatDelta,
  formatWithUnit,
  indicatorByCode,
  INDICATORS,
  isPreliminary,
  isProjection,
  peakCountries,
  ranking,
  type ChartMode,
} from "@/lib/gpi/model";

const MODES: { id: ChartMode; label: string }[] = [
  { id: "trend", label: "Trend" },
  { id: "area", label: "Area" },
  { id: "overlay", label: "Overlay" },
  { id: "scatter", label: "Scatter" },
  { id: "bars", label: "Rank" },
];

const START = "homicide_rate_per_100k";

export function Dashboard({
  pinnedYear,
  pinnedFocus,
  pinnedCountries = [],
  pinnedCode,
  onCountry,
  pinnedMode,
  onMode,
  onSeries,
}: {
  pinnedYear?: number | null;
  pinnedFocus?: string | null;
  pinnedCountries?: string[];
  pinnedCode?: string | null;
  onCountry?: (iso3: string) => void;
  pinnedMode?: ChartMode | null;
  onMode?: (mode: ChartMode) => void;
  onSeries?: (code: string) => void;
}) {
  const [code, setCode] = useState(pinnedCode || START);
  const [year, setYear] = useState(() => pinnedYear ?? defaultYear(pinnedCode || START));
  const [focus, setFocus] = useState(pinnedFocus || "USA");
  const [pins, setPins] = useState<string[]>([]);
  const [compare, setCompare] = useState<string | null>("alcohol_per_capita");
  const [mode, setMode] = useState<ChartMode>(pinnedMode || "trend");
  const [log, setLog] = useState(false);
  const [Chart, setChart] = useState<ComponentType<TrendChartProps> | null>(null);
  const [viewError, setViewError] = useState<string | null>(null);

  const indicator = indicatorByCode(code);
  const yearBounds = coverageFor(code);
  const focusCountry = countryByCode(focus);
  const rows = useMemo(() => ranking(code, year), [code, year]);
  const focusRank = rows.findIndex((row) => row.iso3 === focus);
  const tableRows = useMemo(() => {
    if (pinnedCountries.length) return rows.filter((row) => pinnedCountries.includes(row.iso3));
    const top = rows.slice(0, 8);
    if (focusRank >= 8 && rows[focusRank]) top.unshift(rows[focusRank]);
    return top;
  }, [rows, focusRank, pinnedCountries]);
  const reporting = countriesInYear(code, year);
  const sparse = reporting < peakCountries(code) * 0.4;
  const broadYear = defaultYear(code);
  const logAllowed = mode === "trend" || mode === "bars";
  const clampedYear = Math.min(yearBounds.maxYear, Math.max(yearBounds.minYear, year));
  const viewYear = year;

  useEffect(() => {
    if (pinnedMode) setMode(pinnedMode);
  }, [pinnedMode]);

  useEffect(() => {
    if (pinnedCode) setCode(pinnedCode);
  }, [pinnedCode]);

  useEffect(() => {
    if (pinnedYear) setYear(pinnedYear);
  }, [pinnedYear]);

  useEffect(() => {
    if (pinnedFocus) setFocus(pinnedFocus);
  }, [pinnedFocus]);

  useEffect(() => {
    if (pinnedCountries.length) setPins(pinnedCountries.filter((iso) => iso !== focus).slice(0, 4));
  }, [pinnedCountries, focus]);

  useEffect(() => {
    let live = true;
    void import("@/components/gpi/trend-chart")
      .then((mod) => {
        if (live) setChart(() => mod.TrendChart);
      })
      .catch(() => {
        if (live) setViewError("The chart did not load. The ranking table still answers for this series.");
      });
    return () => {
      live = false;
    };
  }, []);

  function selectIndicator(next: string) {
    const bounds = coverageFor(next);
    setCode(next);
    onSeries?.(next);
    setYear((current) => pinnedYear ?? Math.min(bounds.maxYear, Math.max(bounds.minYear, current)));
    if (compare === next) {
      setCompare(INDICATORS.find((item) => item.code !== next)?.code ?? null);
    }
  }

  function selectCountry(iso3: string) {
    setFocus(iso3);
    onCountry?.(iso3);
  }

  function pinFocus() {
    setPins((current) => (current.includes(focus) ? current : [...current, focus].slice(-4)));
  }

  return (
    <div className="shell">
      <header className="masthead">
        <p className="kicker">Country-year warehouse</p>
        <h2>Look up a table</h2>
        <p className="lede">Homicide, calories, conflict deaths, GDP per person, alcohol, and temperature.</p>
      </header>

      <section className="toolbar" aria-label="Series and year">
        <div className="chip-row" role="group" aria-label="Indicator">
          {INDICATORS.map((item) => (
            <button
              key={item.code}
              type="button"
              className="chip"
              aria-pressed={item.code === code}
              onClick={() => selectIndicator(item.code)}
            >
              {item.short}
            </button>
          ))}
        </div>
        <label className="year-control">
          <span>
            Year {viewYear}
            {viewYear === clampedYear && isProjection(code, viewYear) ? " · projection" : ""}
            {viewYear === clampedYear && isPreliminary(code, viewYear) ? " · preliminary" : ""}
            {viewYear !== clampedYear ? " · No available data" : ""}
          </span>
          {viewYear === clampedYear && (
            <input
              type="range"
              min={yearBounds.minYear}
              max={yearBounds.maxYear}
              value={viewYear}
              onChange={(event) => setYear(Number(event.target.value))}
            />
          )}
        </label>
        {sparse && (
          <button type="button" className="text-button" onClick={() => setYear(broadYear)}>
            Most complete year: {broadYear}
          </button>
        )}
      </section>

      <div className="stage">
        <section className="panel" aria-label="Chart">
          <div className="panel-head">
            <h2>Chart</h2>
            <p>{focusCountry?.name ?? focus}</p>
          </div>
          <div className="chart-tools">
            <div className="chip-row" role="group" aria-label="Chart type">
              {MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip"
                  aria-pressed={mode === item.id}
                  onClick={() => {
                setMode(item.id);
                onMode?.(item.id);
              }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <label className="compare">
              Compare
              <select value={compare ?? ""} onChange={(event) => setCompare(event.target.value || null)}>
                <option value="">None</option>
                {INDICATORS.filter((item) => item.code !== code).map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="text-button" onClick={pinFocus} disabled={pins.includes(focus)}>
              Pin {focusCountry?.name ?? "country"}
            </button>
            <button
              type="button"
              className="text-button"
              aria-pressed={log}
              disabled={!logAllowed}
              onClick={() => setLog((current) => !current)}
            >
              Log scale
            </button>
          </div>
          {pins.length > 0 && (
            <ul className="pins">
              {pins.map((iso) => (
                <li key={iso}>
                  <button type="button" onClick={() => setPins((current) => current.filter((item) => item !== iso))}>
                    {countryByCode(iso)?.name ?? iso} ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          {viewError && !Chart ? (
            <div className="chart-frame">
              <p className="chart-empty">{viewError}</p>
            </div>
          ) : Chart ? (
            <Chart
              mode={mode}
              code={code}
              compare={compare}
              year={viewYear}
              focus={focus}
              pins={pins}
              log={log && logAllowed}
              onSelect={selectCountry}
            />
          ) : (
            <div className="chart-frame">
              <p className="chart-empty">Preparing the chart…</p>
            </div>
          )}
        </section>
      </div>

      <section className="panel rank-panel" aria-label="Ranking">
        <div className="panel-head">
          <h2>Highest in {viewYear}</h2>
          <p>
            {indicator.unit} · {reporting} countries
          </p>
        </div>
        <div className="table-wrap">
          <table>
            <caption className="sr-only">
              Countries ranked by {indicator.name} in {viewYear}
            </caption>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Country</th>
                <th>Value</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row) => {
                const rank = rows.findIndex((item) => item.iso3 === row.iso3) + 1;
                return (
                  <tr key={row.iso3} className={row.iso3 === focus ? "is-focus" : undefined}>
                    <td>{rank}</td>
                    <td>
                      <button type="button" onClick={() => selectCountry(row.iso3)}>
                        {row.name}
                      </button>
                    </td>
                    <td>{formatWithUnit(row.value, indicator)}</td>
                    <td>{formatDelta(row.value, row.previous) ?? "—"}</td>
                  </tr>
                );
              })}
              {tableRows.length === 0 && (
                <tr>
                  <td colSpan={4}><span className="empty-data">No available data</span></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}
