import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { ReportCard } from "@/lib/gpi/reports";
import { TopicIcon } from "@/components/gpi/topic-icon";
import { countryByCode, searchCountries } from "@/lib/gpi/model";
import { isDailyDate, pageHref } from "@/lib/gpi/url-state";

export function TopicBoard({
  date,
  marks,
  countryCode,
  reports,
  catalog,
  onDate,
  onCountry,
  afterRail,
}: {
  date: string | null;
  marks: string[];
  countryCode: string | null;
  reports: ReportCard[];
  catalog: ReportCard[];
  onDate: (date: string, source: "slider" | "calendar") => void;
  onCountry: (iso: string | null) => void;
  afterRail?: ReactNode;
}) {
  const country = countryCode ? countryByCode(countryCode) : undefined;
  const [place, setPlace] = useState(country?.name ?? "");
  useEffect(() => {
    setPlace(country?.name ?? "");
  }, [country?.name]);
  const matches = place && place !== country?.name ? searchCountries(place) : [];
  const inPlace = (report: ReportCard) => !countryCode || report.focusIso === countryCode;
  const tabs = reports.slice(0, 10).filter(inPlace);
  const index = date ? marks.indexOf(date) : -1;
  const daily = isDailyDate(date);
  const today = new Set(reports.slice(0, 10).map((report) => report.slug));
  const rollup = (catalog.length ? catalog : reports).filter(inPlace);
  const linkFor = (slug: string, mark: string | null) =>
    pageHref({
      ...(countryCode ? { country: countryCode } : {}),
      ...(mark ? { date: mark } : {}),
      topic: slug,
    });

  return (
    <section className="topic-board" aria-label="Topics">
      <header className="home-mast">
        <p className="kicker">The day's news</p>
        <h1>Global Population Intelligence</h1>
        <p className="lede">
          The topics people are talking about, then the published statistics for the countries in those stories. A headline count is not copied into a table.
        </p>
      </header>
      {marks.length > 0 && date && (
        <div className="day-controls">
          <div className="day-readout">
            <span>{formatMark(date)}</span>
            <span className="fine">
              {Math.max(index, 0) + 1} of {marks.length}
              {daily ? " · news day" : " · statistical year"}
            </span>
          </div>
          <label className="day-slider">
            <span className="sr-only">Timelapse</span>
            <input
              type="range"
              min={0}
              max={Math.max(marks.length - 1, 0)}
              step={1}
              value={Math.max(index, 0)}
              onChange={(event) => onDate(marks[Number(event.target.value)] ?? date, "slider")}
            />
          </label>
          <label className="day-calendar">
            <span>Calendar</span>
            <input
              type="date"
              min="1930-01-01"
              max="2026-12-31"
              value={daily ? date : `${date}-01-01`}
              onChange={(event) => {
                if (event.target.value) onDate(event.target.value, "calendar");
              }}
            />
          </label>
        </div>
      )}
      <label className="finder">
        <span>Country</span>
        <input
          value={place}
          onChange={(event) => {
            setPlace(event.target.value);
            if (!event.target.value) onCountry(null);
          }}
          placeholder={country?.name ?? "Filter the timeline by country"}
          role="combobox"
          aria-expanded={matches.length > 0}
          aria-controls="timeline-countries"
        />
      </label>
      {matches.length > 0 && (
        <ul id="timeline-countries" className="matches">
          {matches.map((item) => (
            <li key={item.iso3}>
              <button
                type="button"
                onClick={() => {
                  setPlace(item.name);
                  onCountry(item.iso3);
                }}
              >
                {item.name}
                <span>{item.iso3}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {countryCode && country && (
        <p className="fine">
          {country.name} ({countryCode}). The address keeps this country. Clear the field to see every country again.
        </p>
      )}
      {date && !daily && (
        <p className="fine">
          {date} is a statistical year, from 1930 through 2026. News topics are daily from November 2026.
        </p>
      )}
      {daily && tabs.length === 0 && (
        <p className="fine">No topic is recorded for this day{country ? ` in ${country.name}` : ""}.</p>
      )}
      {daily && tabs.length > 0 && date && (
        <nav className="topic-rail" aria-label="Topics on this day">
          {tabs.map((report) => (
            <Link key={report.slug} to={linkFor(report.slug, date)} className="topic-tab">
              <TopicIcon name={report.iconKey} />
              <span>{report.contextLabel ?? report.tabLabel}</span>
            </Link>
          ))}
        </nav>
      )}
      {afterRail}
      <h2>All topics</h2>
      {rollup.length === 0 && (
        <p className="fine">No recorded topic is focused on {country?.name ?? "that country"}.</p>
      )}
      <div className="mosaic">
        {rollup.map((report) => {
          const pageDay = report.pageDay ?? (today.has(report.slug) && daily ? date : null);
          const body = (
            <>
              <span className="report-kicker">
                <TopicIcon name={report.iconKey} />
                {report.category}
                {today.has(report.slug) && daily && <span className="report-rank">Today</span>}
              </span>
              <strong>{report.contextLabel ?? report.tabLabel}</strong>
              <span className="report-dek">{report.findingSummary ?? report.dek}</span>
              <span className="report-meta">{pageDay ?? report.asOf}</span>
            </>
          );
          return (
            <Link
              key={report.slug}
              to={linkFor(report.slug, pageDay ?? date)}
              className={`report-card span-${report.span}${today.has(report.slug) && daily ? " is-active" : ""}`}
              data-category={report.category}
            >
              {body}
            </Link>
          );
        })}
      </div>
      <p className="fine topic-note">
        Each address carries the country, the date, and the topic. A year from 1930 to 2026 is annual. A day from November 2026 is that day's news. The same topic keeps its slug.
      </p>
    </section>
  );
}

function formatMark(mark: string): string {
  const text = String(mark);
  if (text.length === 4) return text;
  const [year, month, date] = text.split("-").map(Number);
  return new Date(Date.UTC(year, (month ?? 1) - 1, date ?? 1)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
