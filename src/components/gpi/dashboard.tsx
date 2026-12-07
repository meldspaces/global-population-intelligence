import { useEffect, useState, type ComponentType } from "react";
import { CountryRank } from "@/components/gpi/country-rank";
import type { TrendChartProps } from "@/components/gpi/trend-chart";
import {
  coverageFor,
  countryByCode,
  countriesInYear,
  defaultYear,
  INDICATORS,
  isPreliminary,
  isProjection,
  peakCountries,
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
  onToggleCountry,
  pinnedMode,
  onMode,
  onSeries,
}: {
  pinnedYear?: number | null;
  pinnedFocus?: string | null;
  pinnedCountries?: string[];
  pinnedCode?: string | null;
  onToggleCountry?: (iso3: string) => void;
  pinnedMode?: ChartMode | null;
  onMode?: (mode: ChartMode) => void;
  onSeries?: (code: string) => void;
}) {
  const [code, setCode] = useState(pinnedCode || START);
  const [year, setYear] = useState(() => pinnedYear ?? defaultYear(pinnedCode || START));
  const [focus, setFocus] = useState(pinnedFocus || "USA");
  const [compare, setCompare] = useState<string | null>("alcohol_per_capita");
  const [mode, setMode] = useState<ChartMode>(pinnedMode || "trend");
  const [log, setLog] = useState(false);
  const [Chart, setChart] = useState<ComponentType<TrendChartProps> | null>(null);
  const [viewError, setViewError] = useState<string | null>(null);

  const yearBounds = coverageFor(code);
  const selected = pinnedCountries.slice(0, 5);
  const chartFocus = selected[0] || focus;
  const chartPins = selected.filter((iso) => iso !== chartFocus);
  const focusCountry = countryByCode(chartFocus);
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
              focus={chartFocus}
              pins={chartPins}
              log={log && logAllowed}
              onSelect={(iso) => onToggleCountry?.(iso)}
            />
          ) : (
            <div className="chart-frame">
              <p className="chart-empty">Preparing the chart…</p>
            </div>
          )}
        </section>
      </div>

      <section className="panel rank-panel" aria-label="Ranking">
        <CountryRank code={code} year={viewYear} countries={selected} onToggle={onToggleCountry} />
      </section>

    </div>
  );
}
