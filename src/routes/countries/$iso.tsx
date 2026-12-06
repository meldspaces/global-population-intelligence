import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { CountryData } from "@/components/gpi/country-data";
import { countryByCode } from "@/lib/gpi/model";
import { SITE_NAME, SITE_URL } from "@/lib/gpi/site";

export const Route = createFileRoute("/countries/$iso")({
  loader: ({ params }) => {
    const iso = params.iso.toUpperCase();
    if (!/^[A-Z]{3}$/.test(iso) || !countryByCode(iso)) throw notFound();
    if (params.iso !== iso) throw redirect({ to: "/countries/$iso", params: { iso } });
    return { iso };
  },
  head: ({ loaderData }) => {
    const iso = loaderData?.iso ?? "";
    const country = iso ? countryByCode(iso) : undefined;
    const name = country ? `${country.name} (${iso})` : iso;
    const title = `${name} · statistics · ${SITE_NAME}`;
    const description = country
      ? `Published statistics for ${country.name}. A cell the source skipped is left empty.`
      : title;
    const url = `${SITE_URL}/countries/${iso}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: function CountryPage() {
    const { iso } = Route.useLoaderData();
    return <CountryData iso={iso} />;
  },
  notFoundComponent: () => (
    <main className="report-page">
      <h1>That country is not on file.</h1>
      <p>
        <Link to="/" search={{ day: undefined }}>
          Back to the day's topics
        </Link>
      </p>
    </main>
  ),
});
