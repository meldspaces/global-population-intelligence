import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";
import { Analysis, sentimentFor } from "@/components/gpi/analysis";
import type { MapViewProps } from "@/components/gpi/map-view";
import { TopicIcon } from "@/components/gpi/topic-icon";
import type { TrendChartProps } from "@/components/gpi/trend-chart";
import { pageHref } from "@/lib/gpi/url-state";
import {
  coverageFor,
  countryByCode,
  defaultYear,
  formatWithUnit,
  indicatorByCode,
  isPreliminary,
  overlayFor,
  ranking,
  searchCountries,
  sourcesForCountry,
  type ChartMode,
} from "@/lib/gpi/model";
import type { ReportDetail } from "@/lib/gpi/reports";

const MODES: { id: ChartMode; label: string }[] = [
  { id: "trend", label: "Trend" },
  { id: "overlay", label: "Overlay" },
  { id: "scatter", label: "Scatter" },
  { id: "bars", label: "Rank" },
];

export function ReportView({
  report,
  embedded = false,
  onCountry,
  pinnedYear,
}: {
  report: ReportDetail;
  embedded?: boolean;
  onCountry?: (iso3: string) => void;
  pinnedYear?: number | null;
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
  const [query, setQuery] = useState("");
  const [MapView, setMapView] = useState<ComponentType<MapViewProps> | null>(null);
  const [Chart, setChart] = useState<ComponentType<TrendChartProps> | null>(null);

  useEffect(() => {
    let live = true;
    void import("@/components/gpi/map-view").then((mod) => {
      if (live) setMapView(() => mod.MapView);
    });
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
  const matches = searchCountries(query);
  const indicator = indicatorByCode(code);
  const tone = sentimentFor(code, viewYear);
  const logAllowed = mode === "trend" || mode === "bars";
  const posts = report.links.filter((link) => link.kind === "social");
  const dayLinks = report.links.filter((link) => link.kind !== "data" && link.kind !== "social" && link.forDay);
  const earlier = report.links.filter((link) => link.kind !== "data" && link.kind !== "social" && !link.forDay);
  const sources = report.links.filter((link) => link.kind === "data");
  const countrySources = sourcesForCountry(focus, seriesList, report.category);
  const reading = countrySources.find((item) => item.code === code);
  const onTopic = seriesList.includes(code);

  function chooseCountry(iso3: string) {
    setFocus(iso3);
    setQuery("");
    onCountry?.(iso3);
    const next = overlayFor(iso3, code, seriesList);
    setCompare(next);
    setMode((current) => {
      if (next && current === "trend") return "overlay";
      if (!next && current === "overlay") return "trend";
      return current;
    });
  }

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
          <p className="lede">{report.dek}</p>
          {report.finding && <p className="finding">{report.finding}</p>}
          {report.contextValue && (
            <p className="finding">
              {report.contextLabel}: {report.contextValue}. {report.contextNote}
            </p>
          )}
        </>
      )}
      <p className="tone">
        {!focus && (
          <>
            <strong>No single country is the subject.</strong> Choose one. The table was not assigned to the United States by default.{" "}
          </>
        )}
        {onTopic && report.contextAligned ? (
          <>
            <strong>Annual table for this topic.</strong> {indicator.short}. Historical years stay annual. The day's count was not written over them. {tone.label}. {tone.method}
          </>
        ) : onTopic ? (
          <>
            <strong>Context on file.</strong> {indicator.short} is not this day's count. The other sources for {focusCountry?.name ?? focus} stay available. The headline was not written into a table.
          </>
        ) : (
          <>
            <strong>Exploring {indicator.short}.</strong> It is not this topic's table. Sources for {focusCountry?.name ?? focus} are ranked by relevance. Choosing one does not write the day's event into it.
          </>
        )}
      </p>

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
              {item.latestYear ? "" : " · no row"}
            </button>
          ))}
        </div>
        <label className="year-control">
          <span>
            Year {viewYear}
            {viewYear === clampedYear && isPreliminary(code, viewYear) ? " · preliminary" : ""}
            {viewYear !== clampedYear ? " · no row in this series" : ""}
            {" · "}
            {focusCountry?.name ?? focus}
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
        iso={focus || undefined}
        asOf={report.observedDay}
        finding={report.finding}
      />

      <div className="stage">
        <section className="panel" aria-label="Map">
          <div className="panel-head">
            <h2>Map</h2>
            <p>
              {indicator.short}, {viewYear}
            </p>
          </div>
          <label className="finder">
            <span>Country</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={focusCountry?.name ?? "Find a country"}
              role="combobox"
              aria-expanded={matches.length > 0}
              aria-controls="report-country-matches"
            />
          </label>
          {matches.length > 0 && (
            <ul id="report-country-matches" className="matches">
              {matches.map((country) => (
                <li key={country.iso3}>
                  <button
                    type="button"
                    onClick={() => chooseCountry(country.iso3)}
                  >
                    {country.name}
                    <span>{country.iso3}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {MapView ? (
            <MapView
              code={code}
              year={viewYear}
              focus={focus}
              onSelect={(iso3) => chooseCountry(iso3)}
            />
          ) : (
            <div className="map-frame">
              <p className="map-fallback">
                Preparing the map for {indicator.short}, {viewYear}.
              </p>
            </div>
          )}
        </section>

        <section className="panel" aria-label="Chart">
          <div className="panel-head">
            <h2>Chart</h2>
            <p>
              {reading?.latestYear
                ? `${focusCountry?.name ?? focus}: ${formatWithUnit(reading.latestValue ?? 0, indicator)} in ${reading.latestYear}${
                    reading.priorYear != null && reading.priorValue != null
                      ? `. Prior ${reading.priorYear}: ${formatWithUnit(reading.priorValue, indicator)}`
                      : ""
                  }.`
                : `${focusCountry?.name ?? focus} has no row in ${indicator.short}.`}
            </p>
            {mode === "overlay" && compare && (
              <p className="fine">
                {indicator.short} against {indicatorByCode(compare).short}, because both have a shared year for{" "}
                {focusCountry?.name ?? "this country"}. Different measures. The correlation is not a cause.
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
                    {item.latestYear ? "" : " · no row"}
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
              focus={focus}
              pins={[]}
              log={log && logAllowed}
              onSelect={setFocus}
            />
          ) : (
            <div className="chart-frame">
              <p className="chart-empty">Preparing the chart…</p>
            </div>
          )}
        </section>
      </div>

      <section className="panel">
        <h2>{onTopic && report.contextAligned ? "Annual source" : "On file, not this topic"}</h2>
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
        <p className="fine">From X and local accounts. A post can explain the day. It is not a country-year table, and its numbers are not imported.</p>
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
      <p className="fine">
        This app does not store information about people who use it. Figures follow the year and country selected
        above and are calculated when the page loads.
      </p>
      <p>
        <Link
          to={pageHref({
            ...(report.observedDay ? { date: report.observedDay } : {}),
            topic: report.slug,
          })}
          className="text-button"
        >
          Back to the atlas
        </Link>
      </p>
    </article>
  );
}
