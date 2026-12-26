// @ts-nocheck
/** Flags a public title the next pass should rename. It does not invent a replacement. */

const GENERIC = new Set(["deaths", "attack", "event"]);

function words(title) {
  return String(title ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

/**
 * @param {string} title
 * @returns {string[]}
 */
export function titleProblems(title) {
  const list = words(title);
  if (!list.length) return ["empty"];
  const problems = [];
  const text = list.join(" ");
  if (/[.!?]/.test(text)) problems.push("sentence");
  if (/^\d+$/.test(list.at(-1))) problems.push("numeric-suffix");
  if (list.at(-1).toLowerCase() === "report") problems.push("trailing-report");
  const last = list.at(-1).toLowerCase();
  if (GENERIC.has(last) && (list.length <= 2 || list.every((word) => GENERIC.has(word.toLowerCase()) || word.toLowerCase() === "the"))) {
    problems.push("generic");
  }
  return problems;
}

/**
 * @param {{ slug: string, title: string }[]} rows
 * @returns {{ slug: string, title: string, problems: string[] }[]}
 */
export function flagTitles(rows) {
  const flagged = [];
  for (const row of rows ?? []) {
    const problems = titleProblems(row?.title);
    if (problems.length) flagged.push({ slug: String(row.slug ?? ""), title: String(row.title ?? ""), problems });
  }
  return flagged;
}
