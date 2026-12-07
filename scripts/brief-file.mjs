/** Assistant-written descriptions. Stored only when the sentence is public copy. */
import { isInternalCopy, publicSentence } from "./public-copy.mjs";

export function parseBriefFile(raw, fileDay) {
  const data = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Brief file must be an object");
  const date = typeof data.date === "string" ? data.date : fileDay;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) throw new Error("Brief file needs date YYYY-MM-DD");
  const day = publicSentence(data.day ?? data.summary ?? "");
  if (data.day && !day) throw new Error("Day summary was rejected as internal or loaded copy");
  if (!Array.isArray(data.topics)) throw new Error("Brief file needs a topics array");
  const topics = [];
  for (const [index, row] of data.topics.entries()) {
    const slug = typeof row?.slug === "string" ? row.slug.trim().toLowerCase() : "";
    if (!/^[a-z0-9-]{1,80}$/.test(slug)) throw new Error(`Topic ${index} needs a slug`);
    const summary = publicSentence(row.summary);
    if (!summary || isInternalCopy(row.summary)) throw new Error(`Topic ${slug} summary was rejected`);
    topics.push({ slug, summary });
  }
  return { date, day, topics };
}
