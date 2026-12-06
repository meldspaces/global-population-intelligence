import { createFileRoute, notFound } from "@tanstack/react-router";
import { DayTopic } from "@/components/gpi/day-topic";
import { notePage } from "@/lib/gpi/page-count";
import { getReport, getTopicDay } from "@/lib/gpi/reports";
import { topicPath } from "@/lib/gpi/site";
import { topicHead } from "@/lib/gpi/topic-meta";

export const Route = createFileRoute("/days/$day/$slug")({
  loader: async ({ params }) => {
    const topic = await getTopicDay({ data: params });
    if (!topic) throw notFound();
    await notePage({ data: topicPath(params.day, params.slug) });
    const report = await getReport({ data: { slug: params.slug, day: params.day } });
    if (!report) throw notFound();
    return { topic, report };
  },
  head: ({ loaderData, params }) => topicHead(loaderData?.topic, params.day, params.slug, null),
  component: function DayTopicPage() {
    const { topic, report } = Route.useLoaderData();
    return <DayTopic topic={topic} report={report} />;
  },
  notFoundComponent: MissingDay,
});

function MissingDay() {
  return (
    <main className="report-page">
      <h1>That day has no page for this topic.</h1>
      <p>Recorded days stay. This address is not one of them.</p>
    </main>
  );
}
