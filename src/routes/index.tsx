import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { DayRollup } from "@/components/gpi/day-rollup";
import { DayTopic } from "@/components/gpi/day-topic";
import { Dashboard } from "@/components/gpi/dashboard";
import { MapView } from "@/components/gpi/map-view";
import { RunLog } from "@/components/gpi/run-log";
import { SeriesIndex } from "@/components/gpi/series-index";
import { TopicBoard } from "@/components/gpi/topic-board";
import { TopicDeck } from "@/components/gpi/topic-deck";
import { TopicFacts } from "@/components/gpi/topic-facts";
import { INDICATORS, countryByCode, type ChartMode } from "@/lib/gpi/model";
import statesJson from "../../public/geo/us-states.json";
import {
  getReport,
  getTopicDay,
  listDayPosts,
  listRuns,
  listSeriesIndex,
  listTopicDay,
  listTopicDeck,
  type TopicDeckCard,
  type ReportDetail,
  type TopicDayPage,
} from "@/lib/gpi/reports";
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
  posts: [],
  warning: null as string | null,
  detail: null as { topic: TopicDayPage; report: ReportDetail } | null,
  deck: [] as TopicDeckCard[],
};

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
    const today = newYorkToday();
    const daily = !deps.date || isDailyDate(deps.date);
    try {
      const topics = await listTopicDay({ data: isDailyDate(deps.date) ? deps.date : null });
      const activeDay = isDailyDate(deps.date) ? deps.date : topics.day;
      const [posts, index, runs, deck] = await Promise.all([
        listDayPosts({ data: daily ? activeDay : null }).catch(() => []),
        listSeriesIndex().catch(() => []),
        listRuns().catch(() => []),
        listTopicDeck().catch(() => []),
      ]);
      let detail: { topic: TopicDayPage; report: ReportDetail } | null = null;
      if (deps.topic && isDailyDate(activeDay) && !INDICATORS.some((item) => item.code === deps.topic)) {
        const topic = await getTopicDay({ data: { day: activeDay, slug: deps.topic } }).catch(() => null);
        const report = topic
          ? await getReport({ data: { slug: deps.topic, day: activeDay } }).catch(() => null)
          : null;
        if (topic && report) detail = { topic, report };
      }
      const warning = topics.days.length
        ? null
        : "No recorded day is in the warehouse yet. The map and the tables stay empty until a day is stored.";
      return { ...topics, index, runs, posts, warning, detail, today, deck };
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
  pendingMs: 200,
  head: ({ loaderData, match }) => {
    const search = match.search as PageSearch;
    const day = search.date ?? loaderData?.day;
    const label = loaderData?.detail?.report?.title || loaderData?.detail?.topic?.label;
    const blurb = loaderData?.detail?.report?.dek || loaderData?.detail?.topic?.summary || loaderData?.detail?.topic?.factCheck;
    const url = `${SITE_URL}${pageHref(search)}`;
    const title = label && day
      ? `${label} · ${day} · ${SITE_NAME}`
      : day
        ? `${SITE_NAME} — ${day}`
        : `${SITE_NAME} — country-year evidence for the day's news`;
    const description = blurb ? String(blurb).slice(0, 180) : SITE_DESCRIPTION;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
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
  const daily = isDailyDate(activeDate);
  const marks = timelineMarks(data.days, today);
  const countries = countryList(search.country);
  const primary = countries[0];
  const country = primary ? countryByCode(primary) : undefined;
  const seriesCode = search.series && INDICATORS.some((item) => item.code === search.series) ? search.series : null;
  const railReports = daily ? data.reports : [];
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
      search: parsePageSearch({ ...search, ...next }),
      replace,
    });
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
        date={activeDate}
        marks={marks}
        countryCode={primary ?? null}
        reports={railReports}
        onDate={(next, source) => go({ date: next }, source === "slider")}
        onCountry={(iso) => go({ country: iso ?? undefined }, false)}
        afterRail={
          <>
            {daily && (
              <DayRollup
                day={activeDate}
                reports={railReports.filter((report) => !search.country || report.focusIso === search.country)}
                seriesCount={data.index.length}
                run={data.runs[0]}
              />
            )}
            {data.detail && (
              <DayTopic topic={data.detail.topic} report={data.detail.report} iso={primary} />
            )}
            {search.topic && daily && !data.detail && !seriesCode && (
              <p className="fine">No stored page for {search.topic} on {activeDate}.</p>
            )}
          </>
        }
      />
      <MapView
        wide
        code={search.topic ? "" : seriesCode ?? ""}
        year={dateYear(activeDate) ?? 2024}
        focus={primary ?? ""}
        selected={countries}
        fitTo={search.topic ? countries : []}
        activity={search.topic || seriesCode || states ? undefined : railReports.map((report) => ({ iso3: report.focusIso ?? "", count: 1 })).filter((row) => row.iso3)}
        asOf={daily ? activeDate : null}
        features={states ? stateFeatures : undefined}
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
        cards={data.deck}
        search={search}
        countries={data.deck.flatMap((card) => card.countries).filter((country, index, list) => list.findIndex((item) => item.iso3 === country.iso3) === index).map((country) => ({ iso3: country.iso3, name: countryByCode(country.iso3)?.name ?? country.iso3 }))}
        onSearch={(next) => go(next, true)}
      />
      {data.detail && <TopicFacts report={data.detail.report} search={search} />}
      {country && !daily && (
        <p className="series-index fine">
          {country.name} ({country.iso3}) in {activeDate}. The table below is the published series for that year.
        </p>
      )}
      <details className="warehouse-more" open={!daily}>
        <summary>Series on file and daily runs</summary>
        <SeriesIndex rows={data.index} />
        <RunLog rows={data.runs} />
      </details>
      <Dashboard
        pinnedYear={daily ? null : dateYear(activeDate)}
        pinnedFocus={primary}
        pinnedCode={seriesCode}
        pinnedMode={(search.chart as ChartMode | undefined) ?? null}
        onMode={(mode) => go({ chart: mode }, true)}
        onSeries={(code) => go({ series: code }, true)}
      />
    </>
  );
}
