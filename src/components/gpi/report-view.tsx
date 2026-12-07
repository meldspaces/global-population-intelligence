import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";
import { Analysis } from "@/components/gpi/analysis";
import { ChartSection } from "@/components/gpi/chart-section";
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

export function ReportView({
  report,
  embedded = false,
  pinnedYear,
  countries = [],
  onToggleCountry,
  chartMode = null,
  compareCode,
  logOn = false,
  onChartMode,
  onCompare,
  onLog,
  seriesCode = null,
  onSeries,
}: {
  report: ReportDetail;
  embedded?: boolean;
  pinnedYear?: number | null;
  countries?: string[];
  onToggleCountry?: (iso3: string) => void;
  chartMode?: ChartMode | null;
  compareCode?: string | null;
  logOn?: boolean;
  onChartMode?: (mode: ChartMode) => void;
  onCompare?: (code: string | null) => void;
  onLog?: (on: boolean) => void;
  seriesCode?: string | null;
  onSeries?: (code: string) => void;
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
  const [mode, setMode] = useState<ChartMode>(chartMode ?? (openingOverlay ? "overlay" : "trend"));
  const [compare, setCompare] = useState<string | null>(compareCode === undefined ? openingOverlay : compareCode);
  const [log, setLog] = useState(logOn);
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

  useEffect(() => {
    if (chartMode) setMode(chartMode);
  }, [chartMode]);

  useEffect(() => {
    if (seriesCode) setCode(seriesCode);
  }, [seriesCode]);

  useEffect(() => {
    if (compareCode !== undefined) setCompare(compareCode);
  }, [compareCode]);

  useEffect(() => {
    setLog(logOn);
  }, [logOn]);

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
    onSeries?.(nextCode);
    if (!onSeries) setYear((current) => Math.min(nextBounds.maxYear, Math.max(nextBounds.minYear, current)));
    if (!onCompare) {
      const next = overlayFor(focus, nextCode, seriesList);
      setCompare(next);
      setMode((current) => (!next && current === "overlay" ? "trend" : current));
    } else if (compare === nextCode) onCompare(null);
  }

  return (
    <article className="report-page">
      {!embedded && (
        <>
          <p className="kicker">
            <TopicIcon name={report.iconKey} /> {report.category} · {report.observedDay ?? report.asOf}
          </p>
          <h1>{publicSentence(report.title) ?? report.title}</h1>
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
          {pinnedYear == null && viewYear === clampedYear && (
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
        <ChartSection
          note={
            selected.length > 1
              ? compared
              : reading?.latestYear
                ? `${focusCountry?.name ?? focus}: ${formatWithUnit(reading.latestValue ?? 0, indicator)} in ${reading.latestYear}`
                : "No available data"
          }
          mode={mode}
          onMode={(next) => {
            setMode(next);
            onChartMode?.(next);
          }}
          compare={compare}
          onCompare={(next) => {
            setCompare(next);
            onCompare?.(next);
          }}
          options={countrySources.filter((item) => item.code !== code).map((item) => ({ code: item.code, name: indicatorByCode(item.code).name }))}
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
        </ChartSection>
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
        <h2>Outlet bias</h2>
        <p className="bias-note">
          Unrated. AllSides Media Bias Ratings are published under CC BY-NC 4.0 and are not offered as a public file. Commercial use needs a written licence from AllSides, so this page does not assign Left, Lean left, Center, Lean right, or Right to an outlet.
        </p>
        <div className="bias-bar" aria-label="Topic bias, entirely unrated">
          <span className="bias-unrated">Unrated</span>
        </div>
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
                {link.publishedOn ? ` · ${link.publishedOn}` : ""}. Relevance {link.relevance}. Outlet bias: unrated.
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
