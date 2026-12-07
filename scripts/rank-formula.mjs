/**
 * Public-interest rank. The same formula is stored by the daily pass and read by the page.
 *
 * rank_score = 100 * (0.50 * interest + 0.30 * coverage + 0.20 * recency)
 * interest  = clamp(signal score, 0, 100) / 100, or 0 when no X signal is stored
 * coverage  = min(1, ln(1 + articles + posts) / ln(21))
 * recency   = exp(-days since the latest finding / 14)
 *
 * Rank 1 is the highest rank_score. Intensity for the accent is rank_score itself.
 */
export function rankScore({ interest = 0, coverageCount = 0, daysSince = 365 }) {
  const interestNorm = Math.min(100, Math.max(0, Number(interest) || 0)) / 100;
  const coverageNorm = Math.min(1, Math.log(1 + Math.max(0, coverageCount)) / Math.log(21));
  const recency = Math.exp(-Math.max(0, daysSince) / 14);
  return Math.round(1000 * (0.5 * interestNorm + 0.3 * coverageNorm + 0.2 * recency)) / 10;
}

export function assignRanks(rows) {
  const ordered = [...rows].sort((a, b) => b.rankScore - a.rankScore || a.slug.localeCompare(b.slug));
  return ordered.map((row, index) => ({ ...row, rankIndex: index + 1 }));
}
