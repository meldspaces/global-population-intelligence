// @ts-nocheck
/** A topic title is a short name. The sentence that produced it stays the summary. */

import { continuingFor, CONTINUING } from "./continuing-topics.mjs";

const RULES = [
  [/old-age dependency|old age dependency|aging world|ageing world|dependency ratio|aging accelerates/, "Aging world dependency"],
  [/fertil|ivf|birth treatment/, "Fertility treatment limits"],
  [/garment|wage protest/, "Bangladesh garment unrest"],
  [/learjet|greenacres/, "Florida Learjet crash"],
  [/assam|delimitation/, "Assam delimitation"],
  [/greece|crete|irregular migrant/, "Greece migrant arrivals"],
  [/ebola/, "Ebola outbreak"],
  [/dengue/, "Dengue outbreak"],
  [/measles/, "Measles outbreak"],
  [/earthquake/, "Earthquake deaths"],
  [/bogor/, "Bogor mine flood"],
  [/gaza|palestin|rafah/, "Gaza conflict"],
  [/ukrain/, "Ukraine conflict"],
  [/yemen|houthi/, "Yemen conflict"],
  [/myanmar/, "Myanmar conflict"],
  [/south sudan/i, "South Sudan famine"],
  [/sudan/i, "Sudan conflict"],
  [/haiti|carrefour/i, "Haiti displacement"],
  [/chip curb|semiconductor|high-tech export/i, "US China chip curbs"],
  [/hormuz/i, "Strait of Hormuz mines"],
];

const FRAGMENT = /\b(including|least|between|after|during|people|killed|injured|reported|several|another|template)\b/i;
const SKIP_PLACE = /^(At|The|After|In|On|An|A|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen|Twenty|Thirty|Between|Least|During|Several|Another|Police|People|Workers|One)$/;

/** @param {string} title */
export function wordCount(title) {
  return String(title ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function clean(title) {
  return String(title ?? "").replace(/\s+/g, " ").trim();
}

function placeFrom(text) {
  const found = [...String(text).matchAll(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\b/g)]
    .map((match) => match[1].replace(/^(The|An|A)\s+/, ""))
    .find((name) => name && !SKIP_PLACE.test(name));
  return found ? found.split(/\s+/).slice(0, 3).join(" ") : "";
}

function kindFrom(text) {
  const source = text.toLowerCase();
  if (/airstrike|missile|conflict|war\b/.test(source)) return "conflict";
  if (/earthquake/.test(source)) return "earthquake";
  if (/flood/.test(source)) return "flood";
  if (/crash|derail/.test(source)) return "crash";
  if (/outbreak|dengue|measles|ebola/.test(source)) return "outbreak";
  if (/explosion|blast/.test(source)) return "explosion";
  if (/protest|unrest|clash/.test(source)) return "unrest";
  if (/migrant|migration|refugee/.test(source)) return "migration";
  if (/\bkill|\bdeaths?\b|\bdead\b|\bdied\b/.test(source)) return "deaths";
  if (/attack|strike|bomb/.test(source)) return "attack";
  return "";
}

const FILLER = new Set(["event", "attack", "another", "around", "reported"]);

/** Names like "Denmark event" or "Attack attack" are not topics. */
export function isVagueTitle(title) {
  const words = clean(title).toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  if (words.at(-1) === "event") return true;
  if (words.every((word) => FILLER.has(word))) return true;
  if (words.includes("another") || words.includes("around")) return true;
  return false;
}

/**
 * @param {string} title
 * @param {string} [summary]
 * @returns {string}
 */
export function shortTitle(title, summary = "") {
  const current = clean(title);
  const fromTitle = continuingFor(current);
  if (fromTitle) return fromTitle.title;
  if (wordCount(current) >= 2 && wordCount(current) <= 5 && !isVagueTitle(current)) return current;
  const family = continuingFor(`${current} ${summary ?? ""}`);
  if (family) return family.title;
  const text = `${current} ${summary ?? ""}`;
  for (const [test, name] of RULES) {
    if (test.test(text)) return name;
  }
  const place = placeFrom(text);
  const kind = kindFrom(text);
  if (!kind) return "";
  const built = `${place ? `${place} ` : ""}${kind}`.split(/\s+/).filter(Boolean).slice(0, 5).join(" ");
  return wordCount(built) >= 2 && !isVagueTitle(built) ? built : "";
}

/**
 * A public topic name is never empty when a title, headline, stored name, or slug is present.
 * @param {string} title
 * @param {string} [summary]
 * @param {string} [slug]
 * @param {string} [stored]
 */
export function publicTopicTitle(title, summary = "", slug = "", stored = "") {
  const named = clean(stored);
  if (named && !isVagueTitle(named)) return named;
  const continuing = CONTINUING.find((topic) => topic.slug === String(slug ?? "").trim().toLowerCase());
  if (continuing) return continuing.title;
  const short = shortTitle(title, summary);
  if (short) return short;
  for (const candidate of [title, summary]) {
    const text = clean(candidate);
    if (!text || isVagueTitle(text)) continue;
    if (wordCount(text) <= 5) return text;
    const clipped = text.split(/\s+/).slice(0, 5).join(" ");
    if (clipped && !isVagueTitle(clipped)) return clipped;
  }
  return clean(String(slug ?? "").replace(/-/g, " "));
}
