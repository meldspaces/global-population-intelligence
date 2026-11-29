import { createFileRoute, notFound } from "@tanstack/react-router";
import { ReportView } from "@/components/gpi/report-view";
import { getReport } from "@/lib/gpi/reports";
import { SITE_NAME, SITE_URL } from "@/lib/gpi/site";

export const Route = createFileRoute("/reports/$slug")({
  loader: async ({ params }) => {
    const report = await getReport({ data: params.slug });
    if (!report) throw notFound();
    return report;
  },
  head: ({ loaderData, params }) => {
    const title = loaderData ? `${loaderData.title} · ${SITE_NAME}` : "Report";
    const description = loaderData?.dek ?? "";
    const url = `${SITE_URL}/reports/${params.slug}`;
    const jsonLd = loaderData
      ? JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: loaderData.title,
          description: loaderData.dek,
          dateModified: loaderData.asOf,
          mainEntityOfPage: url,
          author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
          publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        })
      : "";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: loaderData?.title ?? "Report" },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: jsonLd ? [{ type: "application/ld+json", children: jsonLd }] : [],
    };
  },
  component: ReportPage,
  notFoundComponent: () => (
    <main className="report-page">
      <h1>That report is not in the database.</h1>
      <p>Reports are kept. This address does not match one.</p>
    </main>
  ),
});

function ReportPage() {
  const report = Route.useLoaderData();
  return <ReportView report={report} />;
}
