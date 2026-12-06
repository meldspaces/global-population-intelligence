import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ActivityMap } from "@/components/gpi/activity-map";
import { DayPosts } from "@/components/gpi/day-posts";
import { Dashboard } from "@/components/gpi/dashboard";
import { LocalNews } from "@/components/gpi/local-news";
import { RunLog } from "@/components/gpi/run-log";
import { TopicBoard } from "@/components/gpi/topic-board";
import { SeriesIndex } from "@/components/gpi/series-index";
import { listDayPosts, listMaintained, listRuns, listSeriesIndex, listTopicDay } from "@/lib/gpi/reports";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/gpi/site";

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
      const posts = await listDayPosts({ data: deps.day ?? null }).catch(() => []);
      const catalog = await listMaintained().catch(() => []);
      const index = await listSeriesIndex().catch(() => []);
      const runs = await listRuns().catch(() => []);
      return { ...topics, catalog, index, runs, posts };
    } catch (error) {
      console.error("[reports] unavailable", error);
      return { day: null, days: [] as string[], reports: [], catalog: [], index: [], runs: [], posts: [] };
    }
  },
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
});

function Home() {
  const { day, days, reports, catalog, index, runs, posts } = Route.useLoaderData();
  const navigate = useNavigate({ from: Route.fullPath });
  return (
    <>
      <TopicBoard
        day={day}
        days={days}
        reports={reports}
        catalog={catalog}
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