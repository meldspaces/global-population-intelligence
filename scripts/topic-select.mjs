// @ts-nocheck
/** Fresh page search when a topic is chosen. Prior filters are not carried over. */

import { snapDate, topicSpanMarks } from "./page-url.mjs";
import { seriesFromSources } from "./topic-series.mjs";

const ISO = /^[A-Z]{3}$/;

function uniqueCountries(countries, focusIso) {
  const picked = [];
  for (const raw of [...(countries ?? []), focusIso]) {
    const code = String(raw ?? "").trim().toUpperCase();
    if (!ISO.test(code) || picked.includes(code)) continue;
    picked.push(code);
    if (picked.length === 5) break;
  }
  return picked;
}

/**
 * @param {{
 *   slug: string,
 *   countries?: string[],
 *   focusIso?: string | null,
 *   seriesCodes?: string[],
 *   days?: string[],
 *   historyStart?: number | null,
 *   sources?: { title?: string, summary?: string, excerpt?: string }[],
 *   summary?: string,
 *   title?: string,
 *   dek?: string,
 * }} input
 */
export function selectTopicContext(input) {
  const slug = String(input?.slug ?? "").trim().toLowerCase();
  const articles = (input?.sources ?? []).map((source) => ({
    title: source?.title ?? "",
    summary: source?.summary ?? "",
    excerpt: source?.excerpt ?? "",
  }));
  const contextText = [input?.summary, input?.title, input?.dek].filter(Boolean).join(" ");
  const stored = [...new Set((input?.seriesCodes ?? []).map((code) => String(code ?? "").trim()).filter(Boolean))].slice(0, 5);
  const fromArticles = seriesFromSources(articles);
  const series = stored.length
    ? stored
    : fromArticles.length && articles.some((item) => `${item.title} ${item.summary} ${item.excerpt}`.trim())
      ? fromArticles
      : seriesFromSources([{ summary: contextText }, ...articles]);
  const countries = uniqueCountries(input?.countries, input?.focusIso);
  const days = [...new Set((input?.days ?? []).filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)))].sort();
  const historyStart = Number.isInteger(input?.historyStart) ? input.historyStart : null;
  const marks = topicSpanMarks(days, historyStart);
  const latest = days.at(-1) ?? null;
  const date = latest || (marks.length ? snapDate(historyStart ? String(historyStart) : "", marks) : null);
  return {
    topic: slug,
    ...(countries.length ? { country: countries.join(",") } : {}),
    ...(date ? { date } : {}),
    ...(series[0] ? { series: series[0], chart: "trend" } : {}),
    ...(series[1] && series[1] !== series[0] ? { compare: series[1] } : {}),
  };
}
