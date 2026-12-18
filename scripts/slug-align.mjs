// @ts-nocheck
/** Flag an interest or brief slug that is not on that day's news file. */

export function slugMismatches({ day, newsSlugs, interestSlugs, briefSlugs }) {
  const news = new Set((newsSlugs ?? []).map((slug) => String(slug ?? "").trim().toLowerCase()).filter(Boolean));
  if (!news.size) return [];
  const found = [];
  for (const [kind, slugs] of [
    ["interest", interestSlugs],
    ["briefs", briefSlugs],
  ]) {
    for (const slug of slugs ?? []) {
      const key = String(slug ?? "").trim().toLowerCase();
      if (key && !news.has(key)) found.push({ day, kind, slug: key });
    }
  }
  return found;
}
