import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";
import { Analysis } from "@/components/gpi/analysis";
import { CountryRank } from "@/components/gpi/country-rank";
import { TopicIcon } from "@/components/gpi/topic-icon";
import type { TrendChartProps } from "@/components/gpi/trend-chart";
import { publicSentence } from "@/lib/gpi/public-copy";
import { pageHref } from "@/lib/gpi/url-state";
import {
  coverageFor,
  countryByCode,
  defaultYear,
  formatWithUnit,
  indicatorByCode,
  isPreliminary,
  isProjection,
  overlayFor,
  ranking,
  sourcesForCountry,
  type ChartMode,
} from "@/lib/gpi/model";
import type { ReportDetail } from "@/lib/gpi/reports";

const MODES: { id: ChartMode; label: string }[] = [
  { id: "trend", label: "Trend" },
  { id: "area", label: "Area" },
  { id: "overlay", label: "Overlay" },
  { id: "scatter", label: "Scatter" },
  { id: "bars", label: "Rank" },
];

export function ReportView({
  report,
  embedded = false,
  pinnedYear,
  countries = [],
  onToggleCountry,
}: {
  report: ReportDetail;
  embedded?: boolean;
  pinnedYear?: number | null;
  countries?: string[];
  onToggleCountry?: (iso3: string) => void;
}) {
  const seriesList = report.seriesCodes;
  const openingFocus = report.focusIso ?? "";
  const openingSources = sourcesForCountry(openingFocus || "USA", seriesList, report.category);
  const openingCode = seriesList[0] ?? openingSources.find((item) => item.latestYear)?.code ?? openingSources[0]?.code ?? "";
  const openingOverlay = overlayFor(openingFocus, openingCode, seriesList);
  const openingYear = report.focusYear ?? (openingCode ? defaultYear(openingCode) : 2024);
  const [code, setCode] = useState(openingCode);
  const [year, setYear] = useState(pinnedYear ?? openingYear);
  const [focus, setFocus] = useState(openingFocus);
  const [mode, setMode] = useState<ChartMode>(openingOverlay ? "overlay" : "trend");
  const [compare, setCompare] = useState<string | null>(openingOverlay);
  const [log, setLog] = useState(false);
  const [Chart, setChart] = useState<ComponentType<TrendChartProps> | null>(null);

  useEffect(() => {
    let live = true;
    void import("@/components/gpi/trend-chart").then((mod) => {
      if (live) setChart(() => mod.TrendChart);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (pinnedYear) setYear(pinnedYear);
  }, [pinnedYear]);

  const bounds = coverageFor(code);
  const clampedYear = Math.min(bounds.maxYear, Math.max(bounds.minYear, year));
  const viewYear = year;
  const focusCountry = countryByCode(focus);
  const indicator = indicatorByCode(code);
  const logAllowed = mode === "trend" || mode === "bars";
  const posts = report.links.filter((link) => link.kind === "social");
  const dayLinks = report.links.filter((link) => link.kind !== "data" && link.kind !== "social" && link.forDay);
  const earlier = report.links.filter((link) => link.kind !== "data" && link.kind !== "social" && !link.forDay);
  const sources = report.links.filter((link) => link.kind === "data");
  const countrySources = sourcesForCountry(focus, seriesList, report.category);
  const reading = countrySources.find((item) => item.code === code);
  const selected = countries.slice(0, 5);
  const chartFocus = selected[0] || focus;
  const chartPins = selected.filter((iso) => iso !== chartFocus);
  const compared = selected.length > 1 ? selected.map((iso) => countryByCode(iso)?.name ?? iso).join(", ") : focusCountry?.name ?? focus;

  function selectSeries(nextCode: string) {
    const nextBounds = coverageFor(nextCode);
    setCode(nextCode);
    setYear((current) => Math.min(nextBounds.maxYear, Math.max(nextBounds.minYear, current)));
    const next = overlayFor(focus, nextCode, seriesList);
    setCompare(next);
    setMode((current) => (!next && current === "overlay" ? "trend" : current));
  }

  return (
    <article className="report-page">
      {!embedded && (
        <>
          <p className="kicker">
            <TopicIcon name={report.iconKey} /> {report.category} · {report.observedDay ?? report.asOf}
          </p>
          <h1>{report.contextLabel ?? report.title}</h1>
          {publicSentence(report.dek) && <p className="lede">{publicSentence(report.dek)}</p>}
          {publicSentence(report.finding) && <p className="finding">{publicSentence(report.finding)}</p>}
          {publicSentence(report.contextValue) && (
            <p className="finding">
              {report.contextLabel}: {publicSentence(report.contextValue)}
            </p>
          )}
        </>
      )}
      <section className="toolbar" aria-label="Year and series">
        <div className="chip-row" role="group" aria-label="Sources for this country">
          {countrySources.map((item) => (
            <button
              key={item.code}
              type="button"
              className="chip"
              aria-pressed={item.code === code}
              onClick={() => selectSeries(item.code)}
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
            {" · "}
            {compared}
          </span>
          {viewYear === clampedYear && (
            <input
              type="range"
              min={bounds.minYear}
              max={bounds.maxYear}
              value={viewYear}
              onChange={(event) => setYear(Number(event.target.value))}
            />
          )}
        </label>
      </section>

      <Analysis
        blocks={report.analysis}
        year={viewYear}
        iso={chartFocus || undefined}
        isos={selected}
        asOf={report.observedDay}
        finding={report.finding}
      />

      <div className="stage">
        <section className="panel" aria-label="Chart">
          <div className="panel-head">
            <h2>Chart</h2>
            <p>
              {selected.length > 1
                ? `${compared} on one scale.`
                : reading?.latestYear
                  ? `${focusCountry?.name ?? focus}: ${formatWithUnit(reading.latestValue ?? 0, indicator)} in ${reading.latestYear}${
                      reading.priorYear != null && reading.priorValue != null
                        ? `. Prior ${reading.priorYear}: ${formatWithUnit(reading.priorValue, indicator)}`
                        : ""
                    }.`
                  : "No available data"}
            </p>
            {mode === "overlay" && compare && (
              <p className="fine">
                {indicator.short} and {indicatorByCode(compare).short} for {focusCountry?.name ?? "this country"} in the same year. Cross-section.
              </p>
            )}
          </div>
          <div className="chart-tools">
            <div className="chip-row" role="group" aria-label="Chart type">
              {MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip"
                  aria-pressed={mode === item.id}
                  onClick={() => setMode(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <label className="compare">
              Compare
              <select value={compare ?? ""} onChange={(event) => setCompare(event.target.value || null)}>
                <option value="">None</option>
                {countrySources.filter((item) => item.code !== code).map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.short}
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
          {Chart ? (
            <Chart
              mode={mode}
              code={code}
              compare={compare}
              year={viewYear}
              focus={chartFocus}
              pins={chartPins}
              log={log && logAllowed}
              onSelect={(iso) => (onToggleCountry ? onToggleCountry(iso) : setFocus(iso))}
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

      <section className="panel">
        <h2>Data sources</h2>
        <ul className="link-list">
          {sources.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer">
                {link.title}
              </a>
              <span>
                {link.author ?? "Source"} · relevance {link.relevance}. {link.relevanceReason}
              </span>
            </li>
          ))}
          {sources.length === 0 && <li>No data source cleared the relevance check.</li>}
        </ul>
      </section>
      <section className="panel">
        <h2>Posts</h2>
        <ul className="link-list">
          {posts.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer">
                {link.title}
              </a>
              <span>
                {link.account ? `@${link.account}` : link.author ?? "Unsigned"}
                {link.publishedOn ? ` · ${link.publishedOn}` : ""}. Relevance {link.relevance}. Bias {link.biasAuthor}, {link.biasAccount}, {link.biasPost}.
              </span>
              {link.excerpt && <span>{link.excerpt}</span>}
            </li>
          ))}
          {posts.length === 0 && <li>No X or local post is stored for this topic yet.</li>}
        </ul>
      </section>
      <section className="panel">
        <h2>Sources for {report.observedDay ?? "this page"}</h2>
        <ul className="link-list">
          {dayLinks.map((link) => (
            <li key={link.url}>
              <a href={link.url}>{link.title}</a>
              <span>
                {link.author ?? link.account ?? "Unsigned"}
                {link.publishedOn ? ` · ${link.publishedOn}` : ""}. {link.relevanceReason}
              </span>
              {link.excerpt && <span>{link.excerpt}</span>}
            </li>
          ))}
          {dayLinks.length === 0 && <li>No press or social source was stored for this day.</li>}
        </ul>
      </section>
      {earlier.length > 0 && (
        <section className="panel">
          <h2>Earlier on this page</h2>
          <ul className="link-list">
            {earlier.map((link) => (
              <li key={link.url}>
                <a href={link.url}>{link.title}</a>
                <span>
                  {link.author ?? link.account ?? "Unsigned"}
                  {link.publishedOn ? ` · ${link.publishedOn}` : ""}. {link.relevanceReason}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {report.people.length > 0 && (
        <section className="panel">
          <h2>People named in the sources</h2>
          <ul className="link-list">
            {report.people.map((person) => (
              <li key={`${person.name}-${person.sourceUrl}`}>
                <a href={person.sourceUrl} target="_blank" rel="noreferrer">
                  {person.name}
                </a>
                <span>
                  {person.role}. Named in {person.sourceTitle}.
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p>
        <Link
          to={pageHref({
            ...(report.observedDay ? { date: report.observedDay } : {}),
            topic: report.slug,
          })}
          className="text-button"
          resetScroll={false}
        >
          Back to the atlas
        </Link>
      </p>
    </article>
  );
}
