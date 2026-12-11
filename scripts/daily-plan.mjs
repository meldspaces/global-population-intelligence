/** Pure planning for the daily pipeline. No database and no network. */

export const TOPIC_CAP = 10;
export const TOPIC_FLOOR = 5;

export function newYorkDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

const REGION_ISO = {
  USA: "americas", CAN: "americas", MEX: "americas", BRA: "americas", ARG: "americas", COL: "americas",
  GBR: "europe", FRA: "europe", DEU: "europe", ITA: "europe", GRC: "europe", MDA: "europe", UKR: "europe", POL: "europe", ESP: "europe",
  CHN: "asia", IND: "asia", JPN: "asia", KOR: "asia", MMR: "asia", IDN: "asia", THA: "asia", VNM: "asia",
  NGA: "africa", SDN: "africa", COD: "africa", ZAF: "africa", ETH: "africa", KEN: "africa", EGY: "africa",
  ISR: "middle-east", PSE: "middle-east", YEM: "middle-east", IRN: "middle-east", SAU: "middle-east", IRQ: "middle-east", BOL: "americas",
};

/** Region and theme for the daily rail. Unknown text stays unspecified so a plain priority list is unchanged. */
export function topicSpread(row) {
  const text = `${row?.slug ?? ""} ${row?.topic ?? ""} ${row?.category ?? ""}`.toLowerCase();
  const iso = String(row?.focusIso ?? row?.focus_iso ?? "").toUpperCase();
  let region = REGION_ISO[iso] ?? "unspecified";
  if (region === "unspecified") {
    if (/ukrain|france|greece|italy|moldova|europe|germany|poland|spain/.test(text)) region = "europe";
    else if (/\busa\b|united states|canada|brazil|mexico|america/.test(text)) region = "americas";
    else if (/china|india|myanmar|japan|korea|asia|assam/.test(text)) region = "asia";
    else if (/sudan|nigeria|congo|africa|ethiopia/.test(text)) region = "africa";
    else if (/israel|gaza|yemen|palestine|iran/.test(text)) region = "middle-east";
    else if (/bolivia|peru|ecuador|chile|colombia/.test(text)) region = "americas";
  }
  let theme = "unspecified";
  if (/war|conflict|battle|airstrike|strike/.test(text)) theme = "conflict";
  else if (/migrant|migration|refugee|diaspora|asylum|immigration/.test(text)) theme = "migration";
  else if (/fertil|aging|ageing|dependency|population|birth|census/.test(text)) theme = "demographics";
  else if (/ebola|outbreak|epidemic|health|disease/.test(text)) theme = "health";
  else if (/heat|flood|disaster|earthquake|climate|drought|storm/.test(text)) theme = "climate";
  else if (/gdp|econom|wage|income/.test(text)) theme = "economy";
  return { region, theme };
}

function spreadBucket(value) {
  return value && value !== "unspecified" ? value : null;
}

function withinSpread(row, selected) {
  const region = spreadBucket(row.region);
  const theme = spreadBucket(row.theme);
  const regionFull = Boolean(region && selected.filter((item) => spreadBucket(item.region) === region).length >= 2);
  const themeFull = Boolean(theme && selected.filter((item) => spreadBucket(item.theme) === theme).length >= 2);
  if (regionFull && themeFull) return false;
  if (regionFull && !theme) return false;
  if (themeFull && !region) return false;
  return true;
}

/**
 * Keep one row per story. The rail prefers a new region or theme over a third story
 * from the same place, and still fills the floor when nothing else is available.
 * A second call with the same rows returns the same selection.
 */
export function selectTopics(findings, { cap = TOPIC_CAP, floor = TOPIC_FLOOR } = {}) {
  const bySlug = new Map();
  for (const row of findings ?? []) {
    const slug = row?.slug ? String(row.slug) : "";
    if (!slug) continue;
    const priority = Number(row.priority);
    const spread = topicSpread(row);
    const next = {
      slug,
      priority: Number.isFinite(priority) ? priority : 0,
      topic: row.topic ? String(row.topic) : slug,
      channel: row.channel ? String(row.channel) : null,
      region: row.region || spread.region,
      theme: row.theme || spread.theme,
    };
    const current = bySlug.get(slug);
    if (!current || next.priority > current.priority) bySlug.set(slug, next);
  }
  const pool = [...bySlug.values()].sort(
    (a, b) => b.priority - a.priority || a.slug.localeCompare(b.slug),
  );
  const selected = [];
  while (selected.length < cap && pool.length) {
    const open = pool.filter((row) => withinSpread(row, selected));
    const choiceFrom = open.length ? open : selected.length < floor ? pool : [];
    if (!choiceFrom.length) break;
    const choice = choiceFrom[0];
    selected.push(choice);
    pool.splice(pool.indexOf(choice), 1);
  }
  return {
    selected,
    rest: pool,
    omitted: pool.length,
    shortfall: Math.max(0, floor - selected.length),
  };
}

export function suggestImprovements({
  corrupt = 0,
  conflicts = [],
  shortfall = 0,
  missingFocus = 0,
  unaligned = 0,
  gaps = [],
} = {}) {
  const suggestions = [];
  if (corrupt > 0) {
    suggestions.push(`Repair ${corrupt} conflicting cell(s) in the shipped warehouse file.`);
  }
  for (const line of conflicts.slice(0, 8)) suggestions.push(String(line));
  if (shortfall > 0) {
    suggestions.push(
      `The day is ${shortfall} topic(s) under the floor of ${TOPIC_FLOOR}. Search that day's press and posts. Leave an older day where it is.`,
    );
  }
  if (missingFocus > 0) {
    suggestions.push(`Name a country on ${missingFocus} topic(s) so the map has a place to open.`);
  }
  if (unaligned > 0) {
    suggestions.push(
      `Look for one same-measure country-year table for ${unaligned} topic(s) that are still context only.`,
    );
  }
  if (gaps.length > 0) {
    suggestions.push(
      `Open gaps, still empty: ${gaps.slice(0, 6).join("; ")}. Leave a cell empty until a publisher releases that row.`,
    );
  }
  if (suggestions.length === 0) {
    suggestions.push(
      "No mechanical gap this pass. The next useful change is one newly published year, or one open gap that now has a real table.",
    );
  }
  return suggestions;
}

export function buildRunReport({
  day,
  selection,
  maintainAdded = 0,
  snapshots = 0,
  validationFailures = [],
  suggestions = [],
  database = true,
}) {
  const topics = selection?.selected ?? [];
  const loaded = database
    ? `Mechanical pass for ${day}. Topics on the rail: ${topics.length}. Snapshot rows copied: ${maintainAdded}. Country snapshots inserted: ${snapshots}.`
    : `Mechanical pass for ${day} checked the shipped file only. DATABASE_URL was unset, so nothing was written.`;
  return {
    day,
    sources: loaded,
    changes: topics.length
      ? topics.map((topic) => topic.topic || topic.slug).join("; ")
      : database
        ? "No topics are stored for this day."
        : "Topic selection skipped because DATABASE_URL was unset.",
    bugfixes: validationFailures.length
      ? validationFailures.join(" ")
      : "Validation found no conflicting cells.",
    gaps: suggestions.join(" "),
    pipelineNote: [
      loaded,
      validationFailures.length
        ? `Validation failures: ${validationFailures.join(" | ")}`
        : "Validation failures: none.",
      `Suggested next improvement: ${suggestions[0] ?? "none"}`,
    ].join("\n"),
    cycle: {
      dbChanges: [loaded],
      bugfixes: validationFailures.length ? validationFailures : ["No conflicting cells."],
      uiAdjustments: [],
      sources: topics.map((topic) => topic.topic || topic.slug),
      refreshed: [
        `Snapshots copied: ${maintainAdded}.`,
        `Country snapshots inserted: ${snapshots}.`,
      ],
    },
    topics: topics.map((topic) => ({
      slug: topic.slug,
      priority: topic.priority,
      channel: topic.channel,
    })),
    validationFailures,
    suggestions,
  };
}

export function parseKeys(text) {
  const match = String(text).match(/--- keys ---\n([\s\S]*?)\n--- end keys ---/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

export function parseBackfill(text) {
  const match = String(text).match(/--- backfill ---\n([\s\S]*?)\n--- end backfill ---/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

export function parseCoverage(text) {
  const source = String(text);
  const match = source.match(/--- coverage ---\n([\s\S]*?)\n--- end coverage ---/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

export function parseMaintain(text) {
  const match = String(text).match(/snapshots added:\s*(\d+)/);
  return match ? Number(match[1]) : 0;
}

export function parseIntegrity(text) {
  const source = String(text);
  const corrupt = Number(source.match(/corrupt\s+(\d+)/)?.[1] ?? 0);
  const inserted = source.match(/\[integrity\] fixed[^\n]*snapshots\s+(\d+)/);
  const snapshots = Number(inserted?.[1] ?? 0);
  const conflicts = [...source.matchAll(/^CONFLICT .+$/gm)].map((match) => match[0]);
  return {
    corrupt: Number.isFinite(corrupt) ? corrupt : 0,
    snapshots: Number.isFinite(snapshots) ? snapshots : 0,
    conflicts,
  };
}
