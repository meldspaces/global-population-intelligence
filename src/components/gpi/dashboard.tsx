import { useEffect, useState, type ComponentType } from "react";
import { ChartSection } from "@/components/gpi/chart-section";
import { CountryRank } from "@/components/gpi/country-rank";
import type { TrendChartProps } from "@/components/gpi/trend-chart";
import { compareList } from "../../../scripts/page-url.mjs";
import {
  coverageFor,
  countryByCode,
  countriesInYear,
  defaultYear,
  latestCoveredYear,
  INDICATORS,
  isPreliminary,
  isProjection,
  peakCountries,
  type ChartMode,
} from "@/lib/gpi/model";

const START = "homicide_rate_per_100k";

export function Dashboard({
  pinnedYear,
  pinnedFocus,
  pinnedCountries = [],
  pinnedCode,
  onToggleCountry,
  pinnedMode,
  pinnedCompare = null,
  pinnedLog = false,
  pinnedScale = "raw",
  onMode,
  onCompare,
  onLog,
  onSeries,
  onScale,
}: {
  pinnedYear?: number | null;
  pinnedFocus?: string | null;
  pinnedCountries?: string[];
  pinnedCode?: string | null;
  onToggleCountry?: (iso3: string) => void;
  pinnedMode?: ChartMode | null;
  pinnedCompare?: string | null;
  pinnedLog?: boolean;
  pinnedScale?: "raw" | "index" | "change";
  onMode?: (mode: ChartMode) => void;
  onCompare?: (code: string | null) => void;
  onLog?: (on: boolean) => void;
  onSeries?: (code: string) => void;
  onScale?: (scale: "raw" | "index" | "change") => void;
}) {
  const [code, setCode] = useState(pinnedCode || START);
  const [year, setYear] = useState(() => pinnedYear ?? defaultYear(pinnedCode || START));
  const [focus, setFocus] = useState(pinnedFocus || "USA");
  const [compares, setCompares] = useState<string[]>(() => compareList(pinnedCompare));
  const [scale, setScale] = useState<"raw" | "index" | "change">(pinnedScale);
  const [mode, setMode] = useState<ChartMode>(pinnedMode || "trend");
  const [log, setLog] = useState(pinnedLog);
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
  const shownYear = latestCoveredYear(code, year);
  const viewYear = shownYear;

  useEffect(() => {
    if (pinnedMode) setMode(pinnedMode);
  }, [pinnedMode]);

  useEffect(() => {
    setCompares(compareList(pinnedCompare));
  }, [pinnedCompare]);

  useEffect(() => {
    setLog(pinnedLog);
  }, [pinnedLog]);

  useEffect(() => {
    setScale(pinnedScale);
  }, [pinnedScale]);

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
    if (compares.includes(next)) setCompares(compares.filter((code) => code !== next));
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
            {shownYear === year && viewYear !== clampedYear ? " · No available data" : ""}
          </span>
          {pinnedYear == null && viewYear === clampedYear && (
            <input
              type="range"
              min={yearBounds.minYear}
              max={yearBounds.maxYear}
              value={viewYear}
              onChange={(event) => setYear(Number(event.target.value))}
            />
          )}
        </label>
        {pinnedYear == null && sparse && (
          <button type="button" className="text-button" onClick={() => setYear(broadYear)}>
            Most complete year: {broadYear}
          </button>
        )}
      </section>

      <div className="stage">
        <ChartSection
          note={selected.length > 1 ? selected.map((iso) => countryByCode(iso)?.name ?? iso).join(", ") : focusCountry?.name}
          mode={mode}
          onMode={(next) => {
            setMode(next);
            onMode?.(next);
          }}
          compares={compares}
          onCompare={(next) => {
            setCompares(next);
            onCompare?.(next.join(",") || null);
          }}
          scale={scale}
          onScale={(next) => {
            setScale(next);
            onScale?.(next);
          }}
          options={INDICATORS.filter((item) => item.code !== code).map((item) => ({ code: item.code, name: item.short }))}
          log={log}
          onLog={(next) => {
            setLog(next);
            onLog?.(next);
          }}
          logAllowed={logAllowed}
          countries={selected}
          focusIso={chartFocus}
          onToggle={onToggleCountry}
        >
          {viewError && !Chart ? (
            <div className="chart-frame">
              <p className="chart-empty">{viewError}</p>
            </div>
          ) : Chart ? (
            <Chart
              mode={mode}
              code={code}
              compare={compares[0] ?? null}
              compares={compares}
              scale={scale}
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
        </ChartSection>
      </div>

      <section className="panel rank-panel" aria-label="Ranking">
        <CountryRank code={code} year={viewYear} countries={selected} onToggle={onToggleCountry} />
      </section>

    </div>
  );
}
