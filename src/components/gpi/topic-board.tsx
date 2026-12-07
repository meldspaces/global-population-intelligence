import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { ReportCard } from "@/lib/gpi/reports";
import { TopicIcon } from "@/components/gpi/topic-icon";
import { countryByCode, searchCountries } from "@/lib/gpi/model";
import { DateSlider } from "@/components/gpi/date-slider";
import { COUNTRY_LIMIT, isDailyDate, pageHref, type PageSearch } from "@/lib/gpi/url-state";

export function TopicBoard({
  date,
  marks,
  countries,
  reports,
  onScrub,
  onCommit,
  onCountries,
  hrefSearch,
  brief,
  chips,
  afterRail,
}: {
  date: string | null;
  marks: string[];
  countries: string[];
  reports: ReportCard[];
  onScrub: (date: string) => void;
  onCommit: (date: string) => void;
  onCountries: (isos: string[]) => void;
  hrefSearch: PageSearch;
  brief?: string | null;
  chips?: { key: string; label: string; onRemove: () => void }[];
  afterRail?: ReactNode;
}) {
  const [place, setPlace] = useState("");
  const matches = place ? searchCountries(place).filter((item) => !countries.includes(item.iso3)) : [];
  const tabs = reports.slice(0, 10);
  const daily = date ? isDailyDate(date) : false;
  const linkFor = (slug: string) => pageHref({ ...hrefSearch, date: date ?? hrefSearch.date, topic: slug });

  function addCountry(iso3: string) {
    if (countries.includes(iso3) || countries.length >= COUNTRY_LIMIT) return;
    onCountries([...countries, iso3]);
    setPlace("");
  }

  return (
    <section className="topic-board" aria-label="Topics">
      <header className="home-mast">
        <p className="kicker">The day's news</p>
        <h1 className="brand-title">
          <img src="/brand/meld-logo-metallic.png" alt="" />
          Global Population Intelligence
        </h1>
        {brief && <p className="lede">{brief}</p>}
        {!!chips?.length && (
          <ul className="param-chips">
            {chips.map((chip) => (
              <li key={chip.key}>
                <span>{chip.label}</span>
                <button type="button" aria-label={`Remove ${chip.label}`} onClick={chip.onRemove}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </header>
      {marks.length > 0 && date && <DateSlider marks={marks} date={date} onScrub={onScrub} onCommit={onCommit} />}
      <label className="finder">
        <span>Filter timeline</span>
        <input
          value={place}
          onChange={(event) => setPlace(event.target.value)}
          placeholder={countries.length ? "Add another country" : "Add a country"}
          role="combobox"
          aria-expanded={matches.length > 0}
          aria-controls="timeline-countries"
          disabled={countries.length >= COUNTRY_LIMIT}
        />
      </label>
      {countries.length > 0 && (
        <ul className="picker-chips" aria-label="Selected countries">
          {countries.map((iso3) => (
            <li key={iso3}>
              <button type="button" onClick={() => onCountries(countries.filter((item) => item !== iso3))}>
                {countryByCode(iso3)?.name ?? iso3}
                <span aria-hidden="true"> ×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {matches.length > 0 && (
        <ul id="timeline-countries" className="matches">
          {matches.map((item) => (
            <li key={item.iso3}>
              <button type="button" onClick={() => addCountry(item.iso3)} disabled={countries.length >= COUNTRY_LIMIT}>
                {item.name}
                <span>{item.iso3}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {daily && tabs.length === 0 && <p className="empty-data">No available data</p>}
      {daily && tabs.length > 0 && date && (
        <nav className="topic-rail" aria-label="Topics on this day">
          {tabs.map((report) => (
            <Link
              key={report.slug}
              to={linkFor(report.slug)}
              className={hrefSearch.topic === report.slug ? "topic-tab is-on" : "topic-tab"}
              aria-current={hrefSearch.topic === report.slug ? "page" : undefined}
              resetScroll={false}
            >
              <TopicIcon name={report.iconKey} />
              <span>{report.contextLabel ?? report.tabLabel}</span>
            </Link>
          ))}
        </nav>
      )}
      {afterRail}
    </section>
  );
}

