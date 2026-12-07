import { createFileRoute, notFound } from "@tanstack/react-router";
import { ReportView } from "@/components/gpi/report-view";
import { TopicDay } from "@/components/gpi/topic-day";
import { getReport, getTopicDay } from "@/lib/gpi/reports";
import { SITE_URL } from "@/lib/gpi/site";

export const Route = createFileRoute("/embed/days/$day/$slug")({
  loader: async ({ params }) => {
    const topic = await getTopicDay({ data: params });
    if (!topic) throw notFound();
    const report = await getReport({ data: { slug: params.slug, day: params.day } });
    if (!report) throw notFound();
    return { topic, report };
  },
  head: ({ loaderData, params }) => {
    const topic = loaderData?.topic;
    const canonical = `${SITE_URL}/days/${params.day}/${params.slug}`;
    return {
      meta: [
        { title: topic ? topic.label : "Topic" },
        { name: "description", content: topic?.factCheck ?? "" },
        { name: "robots", content: "noindex" },
        { property: "og:title", content: topic?.label ?? "Topic" },
        { property: "og:description", content: topic?.factCheck ?? "" },
        { property: "og:url", content: canonical },
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: EmbedTopic,
});

function EmbedTopic() {
  const { topic, report } = Route.useLoaderData();
  return (
    <main>
      <TopicDay topic={topic} />
      <ReportView report={report} embedded />
    </main>
  );
}
