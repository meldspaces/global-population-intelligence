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

/**
 * Keep one row per story, highest priority first, at most ten.
 * A second call with the same rows returns the same selection.
 */
export function selectTopics(findings, { cap = TOPIC_CAP, floor = TOPIC_FLOOR } = {}) {
  const bySlug = new Map();
  for (const row of findings ?? []) {
    const slug = row?.slug ? String(row.slug) : "";
    if (!slug) continue;
    const priority = Number(row.priority);
    const next = {
      slug,
      priority: Number.isFinite(priority) ? priority : 0,
      topic: row.topic ? String(row.topic) : slug,
      channel: row.channel ? String(row.channel) : null,
    };
    const current = bySlug.get(slug);
    if (!current || next.priority > current.priority) bySlug.set(slug, next);
  }
  const ranked = [...bySlug.values()].sort(
    (a, b) => b.priority - a.priority || a.slug.localeCompare(b.slug),
  );
  const selected = ranked.slice(0, cap);
  return {
    selected,
    omitted: ranked.length - selected.length,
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
