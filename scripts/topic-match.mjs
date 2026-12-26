/** Match a news candidate to a topic that already has a stable slug. */

import { continuingFor } from "./continuing-topics.mjs";

export function normalizeKey(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Prefer an existing slug. A new slug is proposed only when no existing topic
 * shares the normalized key or enough of its words.
 */
export function matchTopic(candidate, topics) {
  const slug = normalizeKey(candidate?.slug || candidate?.name || "");
  const rows = topics ?? [];
  const exact = rows.find((row) => row.slug === slug || row.normalizedKey === slug || row.normalized_key === slug);
  if (exact) return { slug: exact.slug, matched: true, created: false };
  const named =
    continuingFor(String(candidate?.slug ?? "").replace(/-/g, " ")) ||
    continuingFor(String(candidate?.name ?? ""));
  if (named) return { slug: named.slug, matched: true, created: false };
  const described = `${candidate?.slug || ""} ${candidate?.name || ""} ${candidate?.summary || ""}`;
  const family = continuingFor(described);
  if (family) return { slug: family.slug, matched: true, created: false };
  if (!slug) return { slug: null, matched: false, created: false };

  const tokens = new Set(slug.split("-").filter((token) => token.length > 3));
  let best = null;
  let bestScore = 0;
  for (const row of rows) {
    const key = normalizeKey(row.normalizedKey || row.normalized_key || row.slug);
    const theirs = new Set(key.split("-").filter(Boolean));
    if (!tokens.size || !theirs.size) continue;
    let overlap = 0;
    for (const token of tokens) if (theirs.has(token)) overlap += 1;
    const score = overlap / tokens.size;
    if (score > bestScore) {
      bestScore = score;
      best = row;
    }
  }
  if (best && bestScore >= 0.6) return { slug: best.slug, matched: true, created: false };
  return { slug, matched: false, created: true };
}
