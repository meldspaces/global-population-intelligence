import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { ReportView } from "@/components/gpi/report-view";
import { TopicDay } from "@/components/gpi/topic-day";
import { countryByCode } from "@/lib/gpi/model";
import { notePage } from "@/lib/gpi/page-count";
import { getReport, getTopicDay } from "@/lib/gpi/reports";
import { SITE_NAME, SITE_URL } from "@/lib/gpi/site";

export const Route = createFileRoute("/days/$day/$slug")({
  loader: async ({ params }) => {
    const topic = await getTopicDay({ data: params });
    if (!topic) throw notFound();
    await notePage({ data: `/days/${params.day}/${params.slug}` });
    const report = await getReport({ data: { slug: params.slug, day: params.day } });
    if (!report) throw notFound();
    return { topic, report };
  },
  head: ({ loaderData, params }) => {
    const topic = loaderData?.topic;
    const country = topic?.iso3 ? countryByCode(topic.iso3)?.name : null;
    const place = country && topic && !topic.label.includes(country) ? ` · ${country}` : "";
    const title = topic ? `${topic.label} · ${topic.day}${place} · ${SITE_NAME}` : "Topic";
    const description = `${topic?.day ?? params.day}: ${(topic?.factCheck || topic?.summary || "No finding stored for this date.").slice(0, 180)}`;
    const url = `${SITE_URL}/days/${params.day}/${params.slug}`;
    const jsonLd = topic
      ? JSON.stringify({
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: topic.label,
          datePublished: topic.day,
          dateModified: topic.day,
          description,
          mainEntityOfPage: url,
          url,
          author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
          contentLocation: country ? { "@type": "Country", name: country } : undefined,
          isBasedOn: topic.posts.map((post) => post.url),
        })
      : "";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "keywords", content: [topic?.label, country, topic?.day].filter(Boolean).join(", ") },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { property: "article:published_time", content: params.day },
        { property: "article:modified_time", content: params.day },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [
        { rel: "canonical", href: url },
        { rel: "alternate", type: "application/json", href: `${SITE_URL}/api/topics/${params.day}/${params.slug}` },
      ],
      scripts: jsonLd ? [{ type: "application/ld+json", children: jsonLd }] : [],
    };
  },
  component: DayTopicPage,
  notFoundComponent: () => (
    <main className="report-page">
      <h1>That day has no page for this topic.</h1>
      <p>Recorded days stay. This address is not one of them.</p>
    </main>
  ),
});

function DayTopicPage() {
  const { topic, report } = Route.useLoaderData();
  const navigate = useNavigate();
  return (
    <>
      <TopicDay
        topic={topic}
        onDay={(next) => {
          void navigate({ to: "/days/$day/$slug", params: { day: next, slug: topic.slug } });
        }}
      />
      <ReportView report={report} embedded />
    </>
  );
}
