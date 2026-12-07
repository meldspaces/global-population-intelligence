import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ActivityMap } from "@/components/gpi/activity-map";
import { DayPosts } from "@/components/gpi/day-posts";
import { DayRollup } from "@/components/gpi/day-rollup";
import { Dashboard } from "@/components/gpi/dashboard";
import { LocalNews } from "@/components/gpi/local-news";
import { RunLog } from "@/components/gpi/run-log";
import { TopicBoard } from "@/components/gpi/topic-board";
import { SeriesIndex } from "@/components/gpi/series-index";
import { listDayPosts, listMaintained, listRuns, listSeriesIndex, listTopicDay } from "@/lib/gpi/reports";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/gpi/site";

const emptyHome = {
  day: null as string | null,
  days: [] as string[],
  reports: [],
  catalog: [],
  index: [],
  runs: [],
  posts: [],
  warning: null as string | null,
};

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => {
    const day = search.day;
    return {
      day: typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined,
    };
  },
  loaderDeps: ({ search }) => ({ day: search.day }),
  loader: async ({ deps }) => {
    try {
      const topics = await listTopicDay({ data: deps.day ?? null });
      const [posts, catalog, index, runs] = await Promise.all([
        listDayPosts({ data: deps.day ?? null }).catch(() => []),
        listMaintained().catch(() => []),
        listSeriesIndex().catch(() => []),
        listRuns().catch(() => []),
      ]);
      const warning = topics.days.length
        ? null
        : "No recorded day is in the warehouse yet. The map and the tables stay empty until a day is stored.";
      return { ...topics, catalog, index, runs, posts, warning };
    } catch (error) {
      console.error("[reports] unavailable", error);
      return {
        ...emptyHome,
        warning: "The warehouse did not answer. Reload the page once the database is reachable.",
      };
    }
  },
  pendingComponent: HomePending,
  pendingMs: 200,
  head: ({ loaderData }) => {
    const latest = loaderData?.days.at(-1);
    const day = loaderData?.day;
    const url = day && day !== latest ? `${SITE_URL}/?day=${day}` : `${SITE_URL}/`;
    const title = day ? `${SITE_NAME} — ${day}` : `${SITE_NAME} — country-year evidence for the day's news`;
    return {
      meta: [
        { title },
        { name: "description", content: SITE_DESCRIPTION },
        { property: "og:title", content: title },
        { property: "og:description", content: SITE_DESCRIPTION },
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
  const { day, days, reports, catalog, index, runs, posts, warning } = Route.useLoaderData();
  const navigate = useNavigate({ from: Route.fullPath });
  return (
    <>
      {warning && (
        <p className="notice" role="status">
          {warning}
        </p>
      )}
      <TopicBoard
        day={day}
        days={days}
        reports={reports}
        catalog={catalog}
        afterRail={<DayRollup day={day} reports={reports} seriesCount={index.length} run={runs[0]} />}
        onDay={(next) => {
          const latest = days.at(-1);
          void navigate({
            search: { day: next === latest ? undefined : next },
            replace: true,
          });
        }}
      />
      <ActivityMap day={day} reports={reports} />
      <DayPosts day={day} posts={posts} />
      <LocalNews reports={reports} />
      <details className="warehouse-more">
        <summary>Series on file and daily runs</summary>
        <SeriesIndex rows={index} />
        <RunLog rows={runs} />
      </details>
      <Dashboard />
    </>
  );
}
