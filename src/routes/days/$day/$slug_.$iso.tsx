import { createFileRoute, notFound } from "@tanstack/react-router";
import { DayTopic } from "@/components/gpi/day-topic";
import { countryByCode } from "@/lib/gpi/model";
import { notePage } from "@/lib/gpi/page-count";
import { getReport, getTopicDay } from "@/lib/gpi/reports";
import { topicPath } from "@/lib/gpi/site";
import { topicHead } from "@/lib/gpi/topic-meta";

export const Route = createFileRoute("/days/$day/$slug_/$iso")({
  loader: async ({ params }) => {
    const iso = params.iso.toUpperCase();
    if (!/^[A-Z]{3}$/.test(iso) || !countryByCode(iso)) throw notFound();
    const topic = await getTopicDay({ data: { day: params.day, slug: params.slug } });
    if (!topic) throw notFound();
    await notePage({ data: topicPath(params.day, params.slug, iso) });
    const report = await getReport({ data: { slug: params.slug, day: params.day } });
    if (!report) throw notFound();
    return { topic, report, iso };
  },
  head: ({ loaderData, params }) =>
    topicHead(loaderData?.topic, params.day, params.slug, params.iso.toUpperCase()),
  component: function CountryTopicPage() {
    const { topic, report, iso } = Route.useLoaderData();
    return <DayTopic topic={topic} report={report} iso={iso} />;
  },
  notFoundComponent: () => (
    <main className="report-page">
      <h1>That country is not on this story.</h1>
      <p>The story for the day is still at the address without a country code.</p>
    </main>
  ),
});
