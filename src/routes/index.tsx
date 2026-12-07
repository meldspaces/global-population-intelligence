import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { DayRollup } from "@/components/gpi/day-rollup";
import { DayTopic } from "@/components/gpi/day-topic";
import { ReportView } from "@/components/gpi/report-view";
import { Dashboard } from "@/components/gpi/dashboard";
import { MapView } from "@/components/gpi/map-view";
import { SeriesIndex } from "@/components/gpi/series-index";
import { TopicBoard } from "@/components/gpi/topic-board";
import { TopicDeck } from "@/components/gpi/topic-deck";
import { DayStories, TopicFacts } from "@/components/gpi/topic-facts";
import { INDICATORS, countryByCode, indicatorByCode, type ChartMode } from "@/lib/gpi/model";
import statesJson from "../../public/geo/us-states.json";
import {
  getReport,
  getTopicDay,
  listDayCopy,
  listDayStories,
  listRuns,
  listSeriesIndex,
  listTopicDay,
  listTopicDeck,
  type TopicDeckCard,
  type ReportDetail,
  type TopicDayPage,
} from "@/lib/gpi/reports";
import { dayBrief, publicSentence } from "@/lib/gpi/public-copy";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/gpi/site";
import {
  dateYear,
  countryList,
  isDailyDate,
  pageHref,
  parsePageSearch,
  timelineMarks,
  type PageSearch,
} from "@/lib/gpi/url-state";

const emptyHome = {
  day: null as string | null,
  days: [] as string[],
  reports: [],
  catalog: [],
  index: [],
  runs: [],
  warning: null as string | null,
  copy: { day: null as string | null, topics: [] as { slug: string; summary: string }[] },
  brief: null as string | null,
  stories: [] as { slug: string; label: string; title: string; url: string; summary: string | null; image: string | null; icon: string | null; publishedOn: string | null }[],
  detail: null as { topic: TopicDayPage | null; report: ReportDetail } | null,
  deck: [] as TopicDeckCard[],
};

const pageCache = new Map<string, { at: number; value: Record<string, unknown> }>();

function newYorkToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): PageSearch => parsePageSearch(search),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const cacheKey = JSON.stringify(deps);
    const cached = pageCache.get(cacheKey);
    if (cached && Date.now() - cached.at < 60_000) return cached.value as never;
    const today = newYorkToday();
    const daily = !deps.date || isDailyDate(deps.date);
    try {
      const topics = await listTopicDay({ data: isDailyDate(deps.date) ? deps.date : null });
      const activeDay = deps.date ?? topics.day;
      const [index, runs, deck, copy, stories] = await Promise.all([
        listSeriesIndex().catch(() => []),
        listRuns().catch(() => []),
        listTopicDeck().catch(() => []),
        isDailyDate(activeDay) ? listDayCopy({ data: activeDay }).catch(() => ({ day: null, topics: [] })) : Promise.resolve({ day: null, topics: [] }),
        isDailyDate(activeDay) ? listDayStories({ data: activeDay }).catch(() => []) : Promise.resolve([]),
      ]);
      let detail: { topic: TopicDayPage | null; report: ReportDetail } | null = null;
      if (deps.topic && !INDICATORS.some((item) => item.code === deps.topic)) {
        const topic = isDailyDate(activeDay)
          ? await getTopicDay({ data: { day: activeDay, slug: deps.topic } }).catch(() => null)
          : null;
        const report = await getReport({
          data: { slug: deps.topic, ...(isDailyDate(activeDay) ? { day: activeDay } : {}) },
        }).catch(() => null);
        if (report) detail = { topic, report };
      }
      const warning = topics.days.length
        ? null
        : "No recorded day is in the warehouse yet. The map and the tables stay empty until a day is stored.";
      const topicSummary = deps.topic ? copy.topics.find((item) => item.slug === deps.topic)?.summary ?? null : null;
      const value = { ...topics, index, runs, warning, detail, today, deck, copy, stories, brief: topicSummary || copy.day };
      if (pageCache.size > 48) {
        const oldest = [...pageCache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
        if (oldest) pageCache.delete(oldest[0]);
      }
      pageCache.set(cacheKey, { at: Date.now(), value });
      return value;
    } catch (error) {
      console.error("[reports] unavailable", error);
      return {
        ...emptyHome,
        today,
        warning: "The warehouse did not answer. Reload the page once the database is reachable.",
      };
    }
  },
  pendingComponent: HomePending,
  pendingMs: 800,
  head: ({ loaderData, match }) => {
    const search = match.search as PageSearch;
    const day = search.date ?? loaderData?.day;
    const label = loaderData?.detail?.report?.title || loaderData?.detail?.topic?.label;
    const blurb = loaderData?.brief || loaderData?.detail?.report?.title || loaderData?.detail?.topic?.label;
    const url = `${SITE_URL}${pageHref(search)}`;
    const seriesLabel = search.series && INDICATORS.some((item) => item.code === search.series) ? indicatorByCode(search.series).short : "";
    const title = [label, seriesLabel, day].filter(Boolean).join(" · ") || `${SITE_NAME} — country-year evidence for the day's news`;
    const titled = title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;
    const description = blurb ? String(blurb).slice(0, 180) : SITE_DESCRIPTION;
    return {
      meta: [
        { title: titled },
        { name: "description", content: description },
        { property: "og:title", content: titled },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: Home,
  errorComponent: HomeError,
});

function HomePending() {
  return (
    <section className="topic-board" aria-busy="true" aria-live="polite">
      <p className="kicker">The day's news</p>
      <h1>Global Population Intelligence</h1>
      <p className="lede">Loading the recorded day, the map, and the tables.</p>
    </section>
  );
}

function HomeError({ error }: { error: unknown }) {
  const message = error instanceof Error && error.message ? error.message : "The page failed to load.";
  return (
    <section className="topic-board" role="alert">
      <p className="kicker">The day's news</p>
      <h1>Global Population Intelligence</h1>
      <p className="notice">{message}</p>
    </section>
  );
}

function Home() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const today = data.today;
  const activeDate = search.date ?? (isDailyDate(data.day) ? data.day : today);
  const [liveDate, setLiveDate] = useState(activeDate);
  const scrubTimer = useRef<number | null>(null);
  const searchRef = useRef(search);
  searchRef.current = search;
  useEffect(() => {
    setLiveDate(activeDate);
  }, [activeDate]);
  const daily = isDailyDate(liveDate);
  const marks = timelineMarks(data.days, today);
  const countries = countryList(search.country);
  const primary = countries[0];
  const country = primary ? countryByCode(primary) : undefined;
  const seriesCode = search.series && INDICATORS.some((item) => item.code === search.series) ? search.series : null;
  const railReports = daily ? data.reports : [];
  function matchesCard(card: { slug: string; seriesCodes?: string[]; countries: { iso3: string }[] }) {
    if (search.topic && card.slug !== search.topic) return false;
    if (seriesCode && !(card.seriesCodes ?? []).includes(seriesCode)) return false;
    if (countries.length && !card.countries.some((place) => countries.includes(place.iso3))) return false;
    return true;
  }
  const filteredReports = railReports.filter((report) => {
    if (search.topic && report.slug !== search.topic) return false;
    if (seriesCode && !report.seriesCodes.includes(seriesCode)) return false;
    if (countries.length) {
      const card = data.deck.find((item) => item.slug === report.slug);
      const named = card?.countries.map((place) => place.iso3) ?? [];
      const isos = named.length ? named : report.focusIso ? [report.focusIso] : [];
      if (!isos.some((iso) => countries.includes(iso))) return false;
    }
    return true;
  });
  const deckCards = (daily && liveDate === activeDate
    ? data.deck.filter((card) => filteredReports.some((report) => report.slug === card.slug))
    : data.deck
  ).filter((card) => matchesCard(card));
  const states = search.region === "US" || search.region?.startsWith("US-");
  const stateFeatures = (statesJson as { features: { type: "Feature"; properties: { code: string; name: string }; geometry: { type: string; coordinates: unknown } }[] }).features.map((feature) => ({
    type: "Feature" as const,
    geometry: feature.geometry,
    properties: {
      iso3: feature.properties.code,
      name: feature.properties.name,
      color: search.region === feature.properties.code ? "#8a3b16" : "#d7c4ae",
      valueLabel: feature.properties.name,
    },
  }));

  function go(next: PageSearch, replace: boolean) {
    void navigate({
      search: parsePageSearch({ ...searchRef.current, ...next }),
      replace,
    });
  }

  function scrubDate(next: string) {
    setLiveDate(next);
    if (scrubTimer.current) window.clearTimeout(scrubTimer.current);
    scrubTimer.current = window.setTimeout(() => {
      go({ date: next }, true);
    }, 160);
  }

  function commitDate(next: string) {
    if (scrubTimer.current) window.clearTimeout(scrubTimer.current);
    setLiveDate(next);
    go({ date: next }, false);
  }

  function toggleCountry(iso3: string) {
    if (iso3 === "USA" && !search.region) {
      go({ region: "US", country: "USA" }, false);
      return;
    }
    if (iso3.startsWith("US-")) {
      go({ region: iso3, country: "USA" }, false);
      return;
    }
    const next = new Set(countries);
    if (next.has(iso3)) next.delete(iso3);
    else if (next.size < 10) next.add(iso3);
    go({ country: [...next].join(",") || undefined, region: undefined }, false);
  }

  return (
    <>
      {data.warning && (
        <p className="notice" role="status">
          {data.warning}
        </p>
      )}
      <TopicBoard
        date={liveDate}
        marks={marks}
        countryCode={primary ?? null}
        reports={isDailyDate(liveDate) && liveDate === activeDate ? railReports : []}
        hrefSearch={{ ...search, date: liveDate }}
        onScrub={scrubDate}
        onCommit={commitDate}
        onCountry={(iso) => go({ country: iso ?? undefined }, false)}
        brief={
          liveDate === activeDate
            ? (search.topic
                ? data.copy.topics.find((item) => item.slug === search.topic)?.summary || publicSentence(data.detail?.report.title)
                : data.copy.day) || dayBrief(liveDate, railReports.map((report) => report.title))
            : null
        }
        chips={[
          ...countries.map((iso) => ({
            key: iso,
            label: countryByCode(iso)?.name ?? iso,
            onRemove: () => go({ country: countries.filter((item) => item !== iso).join(",") || undefined }, false),
          })),
          ...(search.region ? [{ key: "region", label: search.region, onRemove: () => go({ region: undefined }, false) }] : []),
          ...(search.topic ? [{ key: "topic", label: search.topic, onRemove: () => go({ topic: undefined }, false) }] : []),
          ...(search.series ? [{ key: "series", label: search.series, onRemove: () => go({ series: undefined }, false) }] : []),
          ...(search.chart ? [{ key: "chart", label: search.chart, onRemove: () => go({ chart: undefined }, false) }] : []),
          ...(search.sort ? [{ key: "sort", label: search.sort, onRemove: () => go({ sort: undefined }, false) }] : []),
          ...(search.q ? [{ key: "q", label: search.q, onRemove: () => go({ q: undefined }, false) }] : []),
          ...(search.date ? [{ key: "date", label: search.date, onRemove: () => go({ date: undefined }, false) }] : []),
          ...(search.map ? [{ key: "map", label: search.map === "states" ? "States" : "Preview", onRemove: () => go({ map: undefined }, false) }] : []),
        ]}
        flags={(countries.length
          ? countries
          : [
              ...new Set(
                (search.topic ? railReports.filter((report) => report.slug === search.topic) : railReports).flatMap((report) => {
                  const card = data.deck.find((item) => item.slug === report.slug);
                  const named = card?.countries.map((item) => item.iso3) ?? [];
                  return named.length ? named : report.focusIso ? [report.focusIso] : [];
                }),
              ),
            ]
        ).map((iso) => ({ iso3: iso, name: countryByCode(iso)?.name ?? iso }))}
        afterRail={
          <>
            {daily && liveDate === activeDate && (
              <DayRollup
                day={liveDate}
                reports={filteredReports}
                seriesCount={data.index.length}
                country={primary}
              />
            )}
            {data.detail?.topic && data.detail.topic.day === liveDate && (
              <DayTopic
                topic={data.detail.topic}
                report={data.detail.report}
                iso={primary}
                search={{ ...search, date: liveDate }}
                pinnedYear={dateYear(liveDate)}
              />
            )}
            {data.detail?.report && !data.detail.topic && (
              <ReportView report={data.detail.report} embedded pinnedYear={dateYear(liveDate)} />
            )}
            {search.topic && daily && liveDate === activeDate && !data.detail && !seriesCode && (
              <p className="fine">No stored page for {search.topic} on {liveDate}.</p>
            )}
          </>
        }
      />
      <MapView
        wide
        code={!search.topic && seriesCode && !states ? seriesCode : ""}
        year={dateYear(liveDate) ?? 2024}
        focus={primary ?? ""}
        selected={states && search.region?.startsWith("US-") ? [search.region] : countries}
        fitTo={search.topic || countries.length ? (countries.length ? countries : filteredReports.flatMap((report) => (report.focusIso ? [report.focusIso] : []))) : []}
        activity={
          search.topic || seriesCode || states || liveDate !== activeDate
            ? search.topic
              ? data.deck
                  .filter((card) => card.slug === search.topic)
                  .flatMap((card) =>
                    (card.countries.length ? card.countries : []).map((place) => ({
                      iso3: place.iso3,
                      count: place.mentions,
                      score: card.rankScore,
                    })),
                  )
              : undefined
            : filteredReports.flatMap((report) => {
                const card = data.deck.find((item) => item.slug === report.slug);
                const places = card?.countries.length
                  ? card.countries
                  : report.focusIso
                    ? [{ iso3: report.focusIso, mentions: 1 }]
                    : [];
                return places.map((place) => ({ iso3: place.iso3, count: place.mentions, score: card?.rankScore ?? report.priority }));
              })
        }
        asOf={daily ? liveDate : null}
        features={states ? stateFeatures : undefined}
        clickMode={search.map === "states" ? "states" : "preview"}
        onMode={(mode) => go({ map: mode }, false)}
        places={filteredReports.reduce<Record<string, { name: string; summary: string; topics: { slug: string; title: string; href: string }[] }>>((bucket, report) => {
          const card = data.deck.find((item) => item.slug === report.slug);
          const named = card?.countries.map((item) => item.iso3) ?? [];
          const isos = named.length ? named : report.focusIso ? [report.focusIso] : [];
          for (const iso of isos) {
            const current = bucket[iso] ?? { name: countryByCode(iso)?.name ?? iso, summary: "", topics: [] };
            if (!current.topics.some((topic) => topic.slug === report.slug)) {
              current.topics.push({
                slug: report.slug,
                title: publicSentence(report.tabLabel) ?? publicSentence(report.title) ?? report.slug,
                href: pageHref({ ...search, date: liveDate, topic: report.slug, country: iso }),
              });
            }
            current.summary = current.topics.map((topic) => topic.title).slice(0, 2).join(" ");
            bucket[iso] = current;
          }
          return bucket;
        }, {})}
        onSelect={toggleCountry}
      />
      {states && (
        <label className="series-index">
          State or territory
          <select value={search.region ?? "US"} onChange={(event) => go({ region: event.target.value }, false)}>
            <option value="US">All states</option>
            {stateFeatures.map((feature) => (
              <option key={feature.properties.iso3} value={feature.properties.iso3}>{feature.properties.name}</option>
            ))}
          </select>
        </label>
      )}
      <TopicDeck
        cards={deckCards}
        search={{ ...search, date: liveDate }}
        countries={data.deck.flatMap((card) => card.countries).filter((country, index, list) => list.findIndex((item) => item.iso3 === country.iso3) === index).map((country) => ({ iso3: country.iso3, name: countryByCode(country.iso3)?.name ?? country.iso3 }))}
        onSearch={(next) => go(next, true)}
      />
      {!search.topic && daily && liveDate === activeDate && (
        <DayStories
          day={liveDate}
          stories={
            !search.topic && !seriesCode && countries.length === 0
              ? data.stories
              : data.stories.filter((story) => data.deck.some((card) => card.slug === story.slug && matchesCard(card)))
          }
          search={{ ...search, date: liveDate }}
        />
      )}
      {data.detail && liveDate === activeDate && <TopicFacts report={data.detail.report} search={{ ...search, date: liveDate }} />}
      <details className="warehouse-more" open={!daily}>
        <summary>Series on file</summary>
        <SeriesIndex rows={seriesCode ? data.index.filter((row) => row.code === seriesCode) : data.index} />
      </details>
      <Dashboard
        pinnedYear={dateYear(liveDate)}
        pinnedFocus={primary}
        pinnedCode={seriesCode}
        pinnedMode={(search.chart as ChartMode | undefined) ?? null}
        onMode={(mode) => go({ chart: mode }, true)}
        onSeries={(code) => go({ series: code }, true)}
      />
    </>
  );
}
