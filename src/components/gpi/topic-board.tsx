import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { ReportCard } from "@/lib/gpi/reports";
import { TopicIcon } from "@/components/gpi/topic-icon";
import { countryByCode, searchCountries } from "@/lib/gpi/model";
import { DateSlider } from "@/components/gpi/date-slider";
import { isDailyDate, pageHref, type PageSearch } from "@/lib/gpi/url-state";

export function TopicBoard({
  date,
  marks,
  countryCode,
  reports,
  onScrub,
  onCommit,
  onCountry,
  hrefSearch,
  afterRail,
}: {
  date: string | null;
  marks: string[];
  countryCode: string | null;
  reports: ReportCard[];
  onScrub: (date: string) => void;
  onCommit: (date: string) => void;
  onCountry: (iso: string | null) => void;
  hrefSearch: PageSearch;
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
  const daily = date ? isDailyDate(date) : false;
  const linkFor = (slug: string) => pageHref({ ...hrefSearch, date: date ?? hrefSearch.date, topic: slug });

  return (
    <section className="topic-board" aria-label="Topics">
      <header className="home-mast">
        <p className="kicker">The day's news</p>
        <h1 className="brand-title">
          <img src="/brand/meld-logo-metallic.png" alt="" />
          Global Population Intelligence
        </h1>
        <p className="lede">
          The topics people are talking about, then the published statistics for the countries in those stories. A headline count is not copied into a table.
        </p>
      </header>
      {marks.length > 0 && date && <DateSlider marks={marks} date={date} onScrub={onScrub} onCommit={onCommit} />}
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
            <Link key={report.slug} to={linkFor(report.slug)} className="topic-tab">
              <TopicIcon name={report.iconKey} />
              <span>{report.contextLabel ?? report.tabLabel}</span>
            </Link>
          ))}
        </nav>
      )}
      {afterRail}
      <p className="fine topic-note">
        Each address carries the country, the date, and the topic. A year from 1930 to 2026 is annual. A day from November 2026 is that day's news. The same topic keeps its slug.
      </p>
    </section>
  );
}

