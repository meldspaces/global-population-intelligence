import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { ReportCard } from "@/lib/gpi/reports";
import { TopicIcon } from "@/components/gpi/topic-icon";
import iso2 from "@/lib/gpi/iso2.json";
import { countryByCode, searchCountries } from "@/lib/gpi/model";
import { DateSlider } from "@/components/gpi/date-slider";

const ISO3 = new Map(Object.entries(iso2 as Record<string, string>).map(([alpha2, alpha3]) => [alpha3, alpha2]));

function flagEmoji(iso3: string): string {
  const alpha2 = ISO3.get(iso3);
  if (!alpha2) return iso3;
  return [...alpha2.toUpperCase()].map((char) => String.fromCodePoint(127397 + char.charCodeAt(0))).join("");
}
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
  brief,
  chips,
  flags,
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
  brief?: string | null;
  chips?: { key: string; label: string; onRemove: () => void }[];
  flags?: { iso3: string; name: string }[];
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
        {!!flags?.length && (
          <div className="flag-ribbon" aria-label="Countries">
            {flags.map((flag) => (
              <button key={flag.iso3} type="button" onClick={() => onCountry(flag.iso3)} title={flag.name}>
                <span aria-hidden="true">{flagEmoji(flag.iso3)}</span>
                <span className="sr-only">{flag.name}</span>
              </button>
            ))}
          </div>
        )}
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
    </section>
  );
}

