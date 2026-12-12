// @ts-nocheck
/**
 * Coverage bias from Wikidata political alignment (P1387) and political ideology (P1142), both CC0.
 * A bucket is used only when every mapped statement agrees.
 * A missing statement, an unmapped statement, or a conflict stays Unrated.
 * The page counts stories and outlets. It does not take a side.
 */
import outletsFile from "../src/lib/gpi/outlets.json" with { type: "json" };

export const RETRIEVED_ON = outletsFile.retrievedOn;
export const BIAS_SOURCE = outletsFile.source;
export const BIAS_SOURCE_URL = outletsFile.sourceUrl;
export const BIAS_METHOD = outletsFile.method;

/** Wikidata alignment items whose English label names one bucket. Anything else is ignored. */
export const ALIGNMENT_BUCKETS = {
  Q164597: "Left",
  Q1129409: "Left",
  Q7272: "Left",
  Q275595: "Left",
  Q737014: "Lean left",
  Q201712: "Lean left",
  Q121254: "Lean left",
  Q6587194: "Center",
  Q844072: "Lean right",
  Q7169: "Lean right",
  Q1043096: "Lean right",
  Q76074: "Right",
  Q204481: "Right",
};

export const LEANINGS = ["Left", "Lean left", "Center", "Lean right", "Right", "Unrated"];

const BY_DOMAIN = new Map(outletsFile.outlets.map((outlet) => [outlet.domain, outlet]));

/** Hosts that Wikidata lists as the same outlet. The target is the stored domain. */
const HOST_ALIAS = {
  "ap.org": "apnews.com",
  "bbc.co.uk": "bbc.com",
  "aje.news": "aljazeera.com",
};

const HOST_PREFIX = new Set(["www", "m", "mobile", "amp", "edition"]);

export function leaningFromAlignments(qids) {
  const buckets = [...new Set((qids ?? []).map((qid) => ALIGNMENT_BUCKETS[qid]).filter(Boolean))];
  return buckets.length === 1 ? buckets[0] : "Unrated";
}

export function domainFromUrl(url) {
  try {
    return normalizeHost(new URL(url).hostname);
  } catch {
    return null;
  }
}

export function normalizeHost(domain) {
  const parts = String(domain ?? "").toLowerCase().split(".").filter(Boolean);
  while (parts.length > 2 && HOST_PREFIX.has(parts[0])) parts.shift();
  const host = parts.join(".");
  return HOST_ALIAS[host] || host || null;
}

export function outletForDomain(domain) {
  let host = normalizeHost(domain);
  while (host && host.includes(".")) {
    const found = BY_DOMAIN.get(host);
    if (found) return found;
    host = host.slice(host.indexOf(".") + 1);
  }
  return host ? BY_DOMAIN.get(host) ?? null : null;
}

export function leaningForDomain(domain) {
  return outletForDomain(domain)?.leaning ?? "Unrated";
}

function share(count, total) {
  if (!total) return 0;
  return Math.round((1000 * count) / total) / 10;
}

function emptyCounts() {
  return Object.fromEntries(LEANINGS.map((leaning) => [leaning, 0]));
}

/** Story share counts each article once. Outlet share counts each domain once. */
export function coverageSplit(rows) {
  const story = emptyCounts();
  const seen = new Map();
  for (const row of rows ?? []) {
    const leaning = LEANINGS.includes(row?.leaning) ? row.leaning : "Unrated";
    story[leaning] += 1;
    const domain = row?.domain || null;
    if (domain && !seen.has(domain)) seen.set(domain, leaning);
  }
  const outlet = emptyCounts();
  for (const leaning of seen.values()) outlet[leaning] += 1;
  const storyTotal = Object.values(story).reduce((sum, count) => sum + count, 0);
  const outletTotal = seen.size;
  const asShares = (counts, total) => Object.fromEntries(LEANINGS.map((leaning) => [leaning, share(counts[leaning], total)]));
  const storyShares = asShares(story, storyTotal);
  return {
    stories: storyTotal,
    outlets: outletTotal,
    story: storyShares,
    outlet: asShares(outlet, outletTotal),
    left: Math.round((storyShares.Left + storyShares["Lean left"]) * 10) / 10,
    center: storyShares.Center,
    right: Math.round((storyShares.Right + storyShares["Lean right"]) * 10) / 10,
    unrated: storyShares.Unrated,
  };
}

export function shareStep(percent) {
  const step = Math.max(0, Math.min(100, Math.round(Number(percent) / 5) * 5));
  return `share-${step}`;
}
