import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ActivityMap } from "@/components/gpi/activity-map";
import { DayPosts } from "@/components/gpi/day-posts";
import { DayRollup } from "@/components/gpi/day-rollup";
import { DayTopic } from "@/components/gpi/day-topic";
import { Dashboard } from "@/components/gpi/dashboard";
import { LocalNews } from "@/components/gpi/local-news";
import { RunLog } from "@/components/gpi/run-log";
import { TopicBoard } from "@/components/gpi/topic-board";
import { SeriesIndex } from "@/components/gpi/series-index";
import { INDICATORS, countryByCode } from "@/lib/gpi/model";
import {
  getReport,
  getTopicDay,
  listDayPosts,
  listMaintained,
  listRuns,
  listSeriesIndex,
  listTopicDay,
  type ReportDetail,
  type TopicDayPage,
} from "@/lib/gpi/reports";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/gpi/site";
import {
  dateYear,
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
      const [posts, catalog, index, runs] = await Promise.all([
        listDayPosts({ data: daily ? activeDay : null }).catch(() => []),
        listMaintained().catch(() => []),
        listSeriesIndex().catch(() => []),
        listRuns().catch(() => []),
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
      return { ...topics, catalog, index, runs, posts, warning, detail, today };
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
  const country = search.country ? countryByCode(search.country) : undefined;
  const series = search.topic && INDICATORS.some((item) => item.code === search.topic) ? search.topic : null;
  const railReports = daily ? data.reports : [];

  function go(next: PageSearch, replace: boolean) {
    void navigate({
      search: parsePageSearch(next),
      replace,
    });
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
        countryCode={search.country ?? null}
        reports={railReports}
        catalog={data.catalog}
        onDate={(next, source) =>
          go({ country: search.country, topic: search.topic, date: next }, source === "slider")
        }
        onCountry={(iso) => go({ country: iso ?? undefined, date: search.date, topic: search.topic }, false)}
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
              <DayTopic topic={data.detail.topic} report={data.detail.report} iso={search.country} />
            )}
            {search.topic && daily && !data.detail && !series && (
              <p className="fine">No stored page for {search.topic} on {activeDate}.</p>
            )}
          </>
        }
      />
      {daily && <ActivityMap day={activeDate} reports={railReports} />}
      {daily && <DayPosts day={activeDate} posts={data.posts} />}
      {daily && <LocalNews reports={railReports} />}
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
        pinnedFocus={search.country}
        pinnedCode={series}
      />
    </>
  );
}
