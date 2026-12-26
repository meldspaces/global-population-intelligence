// @ts-nocheck
/** Build a 2–5 word public title from a stored headline. Words come from the headline or the slug. */

import { titleProblems } from "./title-quality.mjs";

const FILLER = new Set([
  "the", "a", "an", "of", "in", "on", "at", "to", "for", "and", "or", "after", "from", "with", "by",
  "as", "that", "this", "its", "their", "his", "her", "was", "were", "is", "are", "be", "been",
  "into", "over", "than", "more", "least", "people", "person", "says", "said", "report", "reports",
  "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "twenty", "thirty", "another", "others",
  "including", "killed", "injured", "wounding", "wounded",
]);

const EVENTS = [
  [/earthquake/i, "earthquake"],
  [/shooting|shot/i, "shooting"],
  [/collision|collides|collided/i, "collision"],
  [/crash|overturn|veers off|plunges/i, "crash"],
  [/car bomb|bombing|petrol bomb/i, "bombing"],
  [/airstrike|strikes|strike/i, "strike"],
  [/attack|ambush|raid/i, "attack"],
  [/fire|arson/i, "fire"],
  [/explosion|explode|explosives/i, "explosion"],
  [/collapse/i, "collapse"],
  [/hostage/i, "hostages"],
  [/famine/i, "famine"],
  [/displac/i, "displacement"],
  [/outbreak|ebola/i, "outbreak"],
];

function clean(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function words(value) {
  return clean(value).split(" ").filter(Boolean);
}

function titleCase(value) {
  return words(value)
    .map((word) => (word.length <= 2 && word === word.toUpperCase() ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ");
}

function placesFrom(text) {
  const found = [...String(text).matchAll(/\b([A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚÑáéíóúñ'’-]+(?:\s+[A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚÑáéíóúñ'’-]+){0,2})\b/g)]
    .map((match) => match[1].replace(/^(The|An|A)\s+/, ""))
    .filter((name) => name && !FILLER.has(name.toLowerCase()));
  return [...new Set(found)];
}

function eventFrom(text) {
  for (const [test, label] of EVENTS) {
    if (test.test(text) && new RegExp(`\\b${label}\\b`, "i").test(text)) return label;
  }
  return "";
}

function fromSlug(slug) {
  return titleCase(String(slug ?? "").replace(/-/g, " "));
}

/**
 * @param {string} headline
 * @param {string} [slug]
 * @returns {string}
 */
export function titleFromHeadline(headline, slug = "") {
  const text = clean(headline);
  if (text && words(text).length >= 2 && words(text).length <= 5 && titleProblems(text).length === 0) {
    return text;
  }
  const places = placesFrom(text);
  const place = places.at(-1) ?? places[0] ?? "";
  const event = eventFrom(text);
  const built = [place, event].filter(Boolean).join(" ");
  if (built && words(built).length >= 2 && words(built).length <= 5 && titleProblems(built).length === 0) {
    return built;
  }
  const namedPlaces = places.slice(0, 3).join(" ");
  if (namedPlaces && words(namedPlaces).length >= 2 && words(namedPlaces).length <= 5 && titleProblems(namedPlaces).length === 0) {
    return namedPlaces;
  }
  if (place) {
    const extra = words(text).find((word) => !FILLER.has(word.toLowerCase()) && word.toLowerCase() !== place.toLowerCase());
    const pair = extra ? `${place} ${extra}` : "";
    if (pair && titleProblems(pair).length === 0) return pair;
  }
  const content = words(text).filter((word) => !FILLER.has(word.toLowerCase().replace(/[^a-záéíóúñ']/gi, "")));
  const clipped = titleCase(content.slice(0, 5).join(" "));
  if (clipped && words(clipped).length >= 2 && titleProblems(clipped).length === 0) return clipped;
  const slugTitle = fromSlug(slug);
  if (slugTitle && words(slugTitle).length >= 2 && titleProblems(slugTitle).length === 0) return slugTitle;
  if (place && event) return `${place} ${event}`.trim();
  return slugTitle || clipped || text;
}

export function headlineWordsAllowed(title, headline, slug = "") {
  const allowed = new Set(
    `${headline} ${String(slug).replace(/-/g, " ")}`
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean),
  );
  return words(title).every((word) => allowed.has(word.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "")));
}
