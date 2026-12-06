import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { CountryData } from "@/components/gpi/country-data";
import { countryByCode, indicatorByCode } from "@/lib/gpi/model";
import { SITE_NAME, SITE_URL } from "@/lib/gpi/site";

export const Route = createFileRoute("/countries/$iso_/$series")({
  loader: ({ params }) => {
    const iso = params.iso.toUpperCase();
    if (!/^[A-Z]{3}$/.test(iso) || !countryByCode(iso)) throw notFound();
    let seriesName = "";
    try {
      seriesName = indicatorByCode(params.series).short;
    } catch {
      throw notFound();
    }
    if (params.iso !== iso) {
      throw redirect({ to: "/countries/$iso/$series", params: { iso, series: params.series } });
    }
    return { iso, series: params.series, seriesName };
  },
  head: ({ loaderData }) => {
    const iso = loaderData?.iso ?? "";
    const country = iso ? countryByCode(iso) : undefined;
    const name = country ? `${country.name} (${iso})` : iso;
    const seriesName = loaderData?.seriesName ?? "";
    const title = `${name} · ${seriesName} · ${SITE_NAME}`;
    const description = country
      ? `${seriesName} for ${country.name}, from the published country-year table.`
      : title;
    const url = `${SITE_URL}/countries/${iso}/${loaderData?.series ?? ""}`;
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
  component: function CountrySeriesPage() {
    const { iso, series } = Route.useLoaderData();
    return <CountryData iso={iso} series={series} />;
  },
  notFoundComponent: () => (
    <main className="report-page">
      <h1>That table is not on file.</h1>
    </main>
  ),
});
