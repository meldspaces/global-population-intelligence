import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Dashboard } from "@/components/gpi/dashboard";
import { TopicBoard } from "@/components/gpi/topic-board";
import { SeriesIndex } from "@/components/gpi/series-index";
import { listMaintained, listSeriesIndex, listTopicDay } from "@/lib/gpi/reports";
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
      const catalog = await listMaintained().catch(() => []);
      const index = await listSeriesIndex().catch(() => []);
      return { ...topics, catalog, index };
    } catch (error) {
      console.error("[reports] unavailable", error);
      return { day: null, days: [] as string[], reports: [], catalog: [], index: [] };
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
  const { day, days, reports, catalog, index } = Route.useLoaderData();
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
      <SeriesIndex rows={index} />
      <Dashboard />
    </>
  );
}