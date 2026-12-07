// @ts-nocheck
/** A topic title is a short name. The sentence that produced it stays the summary. */

const RULES = [
  [/fertil|ivf|birth treatment/, "Fertility treatment limits"],
  [/old-age dependency|old age dependency/, "Old-age dependency"],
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
  [/sudan/, "Sudan conflict"],
  [/aging world|ageing world|dependency ratio/, "Aging and dependency"],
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
  if (/migrat|refugee/.test(source)) return "migration";
  if (/kill|death|dead|died/.test(source)) return "deaths";
  return "event";
}

/**
 * @param {string} title
 * @param {string} [summary]
 * @returns {string}
 */
export function shortTitle(title, summary = "") {
  const current = clean(title);
  if (wordCount(current) >= 2 && wordCount(current) <= 5 && !FRAGMENT.test(current)) return current;
  const text = `${current} ${summary ?? ""}`;
  for (const [test, name] of RULES) {
    if (test.test(text)) return name;
  }
  const place = placeFrom(text);
  const kind = kindFrom(text);
  const built = (place ? `${place} ${kind}` : kind === "event" ? "Reported event" : `Reported ${kind}`)
    .split(/\s+/)
    .slice(0, 5)
    .join(" ");
  return wordCount(built) >= 2 ? built : "Reported event";
}
