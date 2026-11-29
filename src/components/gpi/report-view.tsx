import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";
import { Analysis, sentimentFor } from "@/components/gpi/analysis";
import type { MapViewProps } from "@/components/gpi/map-view";
import { TopicIcon } from "@/components/gpi/topic-icon";
import type { TrendChartProps } from "@/components/gpi/trend-chart";
import {
  coverageFor,
  countryByCode,
  defaultYear,
  indicatorByCode,
  INDICATORS,
  isPreliminary,
  ranking,
  searchCountries,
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
}: {
  report: ReportDetail;
  embedded?: boolean;
}) {
  const seriesList = report.seriesCodes;
  const openingYear = report.focusYear ?? (seriesList[0] ? defaultYear(seriesList[0]) : 2024);
  const [code, setCode] = useState(seriesList[0] ?? "");
  const [year, setYear] = useState(openingYear);
  const [focus, setFocus] = useState(report.focusIso ?? ranking(seriesList[0] ?? "", openingYear)[0]?.iso3 ?? "USA");
  const [mode, setMode] = useState<ChartMode>("trend");
  const [compare, setCompare] = useState<string | null>(embedded ? null : (seriesList[1] ?? null));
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

  if (!code) {
    const dayLinks = report.links.filter((link) => link.forDay || link.kind === "data");
    const earlier = report.links.filter((link) => link.kind !== "data" && !link.forDay);
    return (
      <article className="report-page">
        {!embedded && (
          <>
            <h1>{report.contextLabel ?? report.title}</h1>
            <p className="lede">{report.dek}</p>
          </>
        )}
        <p className="tone">
          <strong>No annual table matches this topic.</strong> The day's subject chooses the search. A series already on file was not put in its place.
        </p>
        <section className="panel" aria-label="Map">
          <div className="panel-head">
            <h2>Map</h2>
            <p>{countryByCode(focus)?.name ?? "Country in this story"}</p>
          </div>
          {MapView ? (
            <MapView code="" year={year} focus={focus} onSelect={setFocus} />
          ) : (
            <div className="map-frame">
              <p className="map-fallback">Preparing the map.</p>
            </div>
          )}
        </section>
        <section className="panel" aria-label="Chart">
          <div className="panel-head">
            <h2>Chart</h2>
            <p>No annual table is linked yet</p>
          </div>
          <div className="chart-frame">
            <p className="chart-empty">The warehouse has no table for this subject. Nothing else was put in its place.</p>
          </div>
        </section>
        {report.contextValue && (
          <p className="finding">
            {report.contextLabel}: {report.contextValue}. {report.contextNote}
          </p>
        )}
        <section className="panel">
          <h2>Sources for {report.observedDay ?? "this page"}</h2>
          <ul className="link-list">
            {dayLinks.map((link) => (
              <li key={link.url}>
                <a href={link.url}>{link.title}</a>
                <span>
                  {link.author ?? "Unsigned"}
                  {link.publishedOn ? ` · ${link.publishedOn}` : ""}. {link.relevanceReason}
                </span>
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
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    );
  }

  const bounds = coverageFor(code);
  const clampedYear = Math.min(bounds.maxYear, Math.max(bounds.minYear, year));
  const focusCountry = countryByCode(focus);
  const matches = searchCountries(query);
  const indicator = indicatorByCode(code);
  const tone = sentimentFor(code, clampedYear);
  const logAllowed = mode === "trend" || mode === "bars";
  const dayLinks = report.links.filter((link) => link.kind !== "data" && link.forDay);
  const earlier = report.links.filter((link) => link.kind !== "data" && !link.forDay);
  const sources = report.links.filter((link) => link.kind === "data");
  const showSeries = true;
  const compareCodes = embedded ? seriesList : INDICATORS.map((item) => item.code);

  function selectSeries(next: string) {
    const nextBounds = coverageFor(next);
    setCode(next);
    setYear((current) => Math.min(nextBounds.maxYear, Math.max(nextBounds.minYear, current)));
    if (compare === next) setCompare(seriesList.find((item) => item !== next) ?? null);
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
        {showSeries && report.contextAligned ? (
          <>
            <strong>Annual table for this topic.</strong> {indicator.short}. Historical years stay annual. The day's count was not written over them. {tone.label}. {tone.method}
          </>
        ) : showSeries ? (
          <>
            <strong>Context on file.</strong> {indicator.short} is not this day's count. The map is on the country in the story. The headline was not written into the table.
          </>
        ) : (
          <>
            <strong>No annual table matches this topic.</strong> The day's subject chooses the search. A series already on file was not put in its place.
          </>
        )}
      </p>

      {showSeries && (
      <>
      <section className="toolbar" aria-label="Year and series">
        {seriesList.length > 1 && (
          <div className="chip-row" role="group" aria-label="Series">
            {seriesList.map((item) => (
              <button
                key={item}
                type="button"
                className="chip"
                aria-pressed={item === code}
                onClick={() => selectSeries(item)}
              >
                {indicatorByCode(item).short}
              </button>
            ))}
          </div>
        )}
        <label className="year-control">
          <span>
            Year {clampedYear}
            {isPreliminary(code, clampedYear) ? " · preliminary" : ""}
            {" · "}
            {focusCountry?.name ?? focus}
          </span>
          <input
            type="range"
            min={bounds.minYear}
            max={bounds.maxYear}
            value={clampedYear}
            onChange={(event) => setYear(Number(event.target.value))}
          />
        </label>
      </section>

      {!embedded && <Analysis blocks={report.analysis} year={clampedYear} iso={focus} />}

      <div className="stage">
        <section className="panel" aria-label="Map">
          <div className="panel-head">
            <h2>Map</h2>
            <p>
              {indicator.short}, {clampedYear}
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
                    onClick={() => {
                      setFocus(country.iso3);
                      setQuery("");
                    }}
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
              year={clampedYear}
              focus={focus}
              onSelect={(iso3) => {
                setFocus(iso3);
                setQuery("");
              }}
            />
          ) : (
            <div className="map-frame">
              <p className="map-fallback">
                Preparing the map for {indicator.short}, {clampedYear}.
              </p>
            </div>
          )}
        </section>

        <section className="panel" aria-label="Chart">
          <div className="panel-head">
            <h2>Annual series</h2>
            <p>Computed from the warehouse</p>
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
                {INDICATORS.filter((item) => compareCodes.includes(item.code) && item.code !== code).map((item) => (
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
              year={clampedYear}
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
      </>
      )}

      <section className="panel">
        <h2>{showSeries && report.contextAligned ? "Annual source" : "On file, not this topic"}</h2>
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
        <Link to="/" search={{ day: report.observedDay ?? undefined }} className="text-button">
          Back to the atlas
        </Link>
      </p>
    </article>
  );
}
