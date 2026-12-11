import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { ReportCard } from "@/lib/gpi/reports";
import { TopicIcon } from "@/components/gpi/topic-icon";
import { searchCountries } from "@/lib/gpi/model";
import { DateSlider } from "@/components/gpi/date-slider";
import { humanizeCopy, publicSentence } from "@/lib/gpi/public-copy";
import { COUNTRY_LIMIT, isDailyDate, pageHref, type PageSearch } from "@/lib/gpi/url-state";

export function TopicBoard({
  date,
  marks,
  countries,
  reports,
  onScrub,
  onCommit,
  spanLabel,
  onCountries,
  onOpenTopic,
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
  spanLabel?: string | null;
  onCountries: (isos: string[]) => void;
  onOpenTopic?: (slug: string) => void;
  hrefSearch: PageSearch;
  brief?: string | null;
  chips?: { key: string; label: string; onRemove: () => void }[];
  afterRail?: ReactNode;
}) {
  const [place, setPlace] = useState("");
  const [copied, setCopied] = useState(false);
  const matches = place ? searchCountries(place).filter((item) => !countries.includes(item.iso3)) : [];
  const tabs = reports.slice(0, 10);
  const daily = date ? isDailyDate(date) : false;
  const linkFor = (slug: string) => pageHref({ ...hrefSearch, date: date ?? hrefSearch.date, topic: slug });
  const topicName = (report: { title: string; tabLabel: string; contextLabel: string | null }) => {
    const tab = publicSentence(report.tabLabel);
    const title = publicSentence(report.title);
    const place = publicSentence(report.contextLabel);
    if (tab && place && tab === place) return title ?? tab;
    return tab ?? title ?? report.title;
  };

  async function shareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  function addCountry(iso3: string) {
    if (countries.includes(iso3) || countries.length >= COUNTRY_LIMIT) return;
    onCountries([...countries, iso3]);
    setPlace("");
  }

  return (
    <section className="topic-board" aria-label="Topics">
      <div className="site-header">
        <header className="home-mast">
          <h1 className="brand-title">
            <img src="/brand/meld-logo-metallic.png" alt="" />
            Global Population Intelligence
            <button
              type="button"
              className="share-link"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => void shareLink()}
            >
              {copied ? "Copied" : "Share"}
            </button>
          </h1>
          {brief && <p className="lede">{humanizeCopy(brief)}</p>}
          <ul className={`param-chips scroll-quiet${chips?.length ? "" : " is-empty"}`} aria-hidden={chips?.length ? undefined : true}>
              {(chips ?? []).map((chip) => (
                <li key={chip.key}>
                  <span>{chip.label}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${chip.label}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={chip.onRemove}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
        </header>
        <div className="header-tools">
          {marks.length > 0 && date && <DateSlider marks={marks} date={date} onScrub={onScrub} onCommit={onCommit} spanLabel={spanLabel} />}
          <label className="finder">
            <span className="sr-only">Filter timeline</span>
            <input
              value={place}
              onChange={(event) => setPlace(event.target.value)}
              onMouseDown={(event) => {
                event.currentTarget.focus({ preventScroll: true });
              }}
              onFocus={() => {
                const y = window.scrollY;
                requestAnimationFrame(() => window.scrollTo({ top: y, left: 0, behavior: "instant" }));
              }}
              placeholder="Add a country"
              role="combobox"
              aria-expanded={matches.length > 0}
              aria-controls="timeline-countries"
              disabled={countries.length >= COUNTRY_LIMIT}
            />
          </label>
        </div>
        {daily && date && (
          <nav className="topic-rail scroll-quiet" aria-label="Topics on this day">
            {tabs.map((report) => (
              <Link
                key={report.slug}
                to={linkFor(report.slug)}
                className={hrefSearch.topic === report.slug ? "topic-tab is-on" : "topic-tab"}
                aria-current={hrefSearch.topic === report.slug ? "page" : undefined}
                resetScroll={false}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                  event.preventDefault();
                  onOpenTopic?.(report.slug);
                }}
              >
                <TopicIcon name={report.iconKey} />
                <span>{topicName(report)}</span>
              </Link>
            ))}
          </nav>
        )}
      </div>
      {daily && tabs.length === 0 && <p className="empty-data rail-reserve">No available data</p>}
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
      {afterRail}
    </section>
  );
}

