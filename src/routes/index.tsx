import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/gpi/dashboard";
import { TopicBoard } from "@/components/gpi/topic-board";
import { listReports } from "@/lib/gpi/reports";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/gpi/site";

export const Route = createFileRoute("/")({
  loader: async () => {
    try {
      return await listReports();
    } catch (error) {
      console.error("[reports] unavailable", error);
      return [];
    }
  },
  head: () => ({
    meta: [
      { title: `${SITE_NAME} — country-year evidence for the day's news` },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:title", content: SITE_NAME },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
  }),
  component: Home,
});

function Home() {
  const reports = Route.useLoaderData();
  return (
    <>
      <TopicBoard reports={reports} />
      <Dashboard />
    </>
  );
}
