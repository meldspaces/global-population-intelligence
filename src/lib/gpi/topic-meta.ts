import { countryByCode } from "@/lib/gpi/model";
import { SITE_NAME, SITE_URL, topicPath } from "@/lib/gpi/site";

type TopicMeta = {
  label: string;
  day: string;
  factCheck: string;
  summary: string;
  iso3: string | null;
  posts: { url: string }[];
};

export function topicHead(topic: TopicMeta | null | undefined, day: string, slug: string, iso: string | null) {
  const named = iso ? countryByCode(iso) : null;
  const country = named?.name ?? (topic?.iso3 ? countryByCode(topic.iso3)?.name : null);
  const place = named
    ? topic && topic.label.includes(named.name)
      ? ""
      : ` · ${named.name}`
    : country && topic && !topic.label.includes(country)
      ? ` · ${country}`
      : "";
  const title = topic ? `${topic.label} · ${topic.day}${place} · ${SITE_NAME}` : "Topic";
  const description = `${day}: ${(topic?.factCheck || topic?.summary || "No finding stored for this date.").slice(0, 180)}`;
  const url = `${SITE_URL}${topicPath(day, slug, named?.iso3)}`;
  const jsonLd = topic
    ? JSON.stringify({
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        headline: topic.label,
        datePublished: topic.day,
        dateModified: topic.day,
        description,
        mainEntityOfPage: `${SITE_URL}${topicPath(day, slug)}`,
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
      { name: "keywords", content: [topic?.label, named?.name ?? country, day].filter(Boolean).join(", ") },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: url },
      { property: "article:published_time", content: day },
      { property: "article:modified_time", content: day },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [
      { rel: "canonical", href: url },
      { rel: "alternate", type: "application/json", href: `${SITE_URL}/api/topics/${day}/${slug}` },
    ],
    scripts: jsonLd ? [{ type: "application/ld+json", children: jsonLd }] : [],
  };
}
