import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { ReportCard } from "@/lib/gpi/reports";
import { TopicIcon } from "@/components/gpi/topic-icon";
import { countryByCode, searchCountries } from "@/lib/gpi/model";

export function TopicBoard({
  day,
  days,
  reports,
  catalog,
  onDay,
  afterRail,
}: {
  day: string | null;
  days: string[];
  reports: ReportCard[];
  catalog: ReportCard[];
  onDay: (day: string) => void;
  afterRail?: ReactNode;
}) {
  const [place, setPlace] = useState("");
  const [iso, setIso] = useState<string | null>(null);
  const matches = searchCountries(place);
  const country = iso ? countryByCode(iso) : undefined;
  const inPlace = (report: ReportCard) => !iso || report.focusIso === iso;
  const tabs = reports.slice(0, 10).filter(inPlace);
  const index = day ? days.indexOf(day) : -1;
  const first = days[0];
  const last = days[days.length - 1];
  const today = new Set(reports.slice(0, 10).map((report) => report.slug));
  const rollup = (catalog.length ? catalog : reports).filter(inPlace);

  return (
    <section className="topic-board" aria-label="Topics">
      <header className="home-mast">
        <p className="kicker">The day's news</p>
        <h1>Global Population Intelligence</h1>
        <p className="lede">
          The topics people are talking about, then the published statistics for the countries in those stories. A headline count is not copied into a table.
        </p>
      </header>
      {days.length === 0 && <p className="fine">No recorded day is available to open.</p>}
      {days.length > 0 && day && (
        <div className="day-controls">
          <div className="day-readout">
            <span>{formatDay(day)}</span>
            <span className="fine">
              {index + 1} of {days.length} recorded days
            </span>
          </div>
          <label className="day-slider">
            <span className="sr-only">Timelapse</span>
            <input
              type="range"
              min={0}
              max={Math.max(days.length - 1, 0)}
              step={1}
              value={Math.max(index, 0)}
              onChange={(event) => onDay(days[Number(event.target.value)] ?? day)}
            />
          </label>
          <label className="day-calendar">
            <span>Calendar</span>
            <input
              type="date"
              min={first}
              max={last}
              value={day}
              onChange={(event) => {
                if (event.target.value) onDay(event.target.value);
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
            if (!event.target.value) setIso(null);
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
                  setIso(item.iso3);
                  setPlace(item.name);
                }}
              >
                {item.name}
                <span>{item.iso3}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {iso && country && (
        <p className="fine">
          <Link to="/countries/$iso" params={{ iso }}>
            {country.name} ({iso}) statistics
          </Link>
          . The slider still moves the date. Clear the field to see every country again.
        </p>
      )}
      {day && tabs.length === 0 && (
        <p className="fine">No topic is recorded for this day{country ? ` in ${country.name}` : ""}.</p>
      )}
      {tabs.length > 0 && day && (
        <nav className="topic-rail" aria-label="Topics on this day">
          {tabs.map((report) => (
            <Link
              key={report.slug}
              to="/days/$day/$slug"
              params={{ day, slug: report.slug }}
              className="topic-tab"
            >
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
          const pageDay = report.pageDay ?? (today.has(report.slug) ? day : null);
          const body = (
            <>
              <span className="report-kicker">
                <TopicIcon name={report.iconKey} />
                {report.category}
                {today.has(report.slug) && <span className="report-rank">Today</span>}
              </span>
              <strong>{report.contextLabel ?? report.tabLabel}</strong>
              <span className="report-dek">{report.findingSummary ?? report.dek}</span>
              <span className="report-meta">{pageDay ?? report.asOf}</span>
            </>
          );
          return pageDay ? (
            <Link
              key={report.slug}
              to="/days/$day/$slug"
              params={{ day: pageDay, slug: report.slug }}
              className={`report-card span-${report.span}${today.has(report.slug) ? " is-active" : ""}`}
              data-category={report.category}
            >
              {body}
            </Link>
          ) : (
            <Link
              key={report.slug}
              to="/reports/$slug"
              params={{ slug: report.slug }}
              className={`report-card span-${report.span}`}
              data-category={report.category}
            >
              {body}
            </Link>
          );
        })}
      </div>
      <p className="fine topic-note">
        The tabs are this day's topics and open the topic. The grid is every topic the warehouse still keeps. The country field filters both. The slider is the timelapse.
      </p>
    </section>
  );
}

function formatDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}