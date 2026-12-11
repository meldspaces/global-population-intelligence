// @ts-nocheck
import { humanDate, publicSentence } from "./public-copy.mjs";
import { pageHref } from "./page-url.mjs";

export const SITE_URL = "https://global-population-intelligence-production.up.railway.app";

export function shareImagePath(search) {
  const href = pageHref(search ?? {});
  const query = href.startsWith("/?") ? href.slice(2) : "";
  return query ? `/api/og?${query}` : "/api/og";
}

export function shareDescription(text, fallback) {
  const sentence = publicSentence(text) || publicSentence(fallback) || "Country-year evidence for the day's news.";
  return sentence.replace(/\b\d{4}-\d{2}-\d{2}\b/g, (iso) => humanDate(iso));
}

export function shareTitle(parts) {
  const body = parts.filter(Boolean);
  const title = body.length ? body.join(" · ") : "Global Population Intelligence";
  return title.includes("Global Population Intelligence") ? title : `${title} · Global Population Intelligence`;
}

export function shareMeta({ title, description, url, image }) {
  return [
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: image },
    { property: "og:url", content: url },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
  ];
}

export function shareHead(search, { label, summary, seriesLabel }) {
  const day = search?.date ? humanDate(search.date) : "";
  const title = shareTitle([label, seriesLabel, day]);
  const description = shareDescription(summary, seriesLabel ? `${seriesLabel} for the selected countries.` : "");
  const path = pageHref(search ?? {});
  const url = `${SITE_URL}${path}`;
  const image = `${SITE_URL}${shareImagePath(search)}`;
  return { title, description, url, image, meta: shareMeta({ title, description, url, image }) };
}
