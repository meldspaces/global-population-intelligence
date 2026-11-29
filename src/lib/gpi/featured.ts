import {
  countryByCode,
  formatValue,
  formatWithUnit,
  indicatorByCode,
  isPreliminary,
  priorPoint,
  valueAt,
  yearSummary,
  type Indicator,
} from "./model";

export type Spot = {
  code: string;
  year: number;
  label: string;
  focus?: string;
};

/**
 * News framing only. Numbers are never stored here — `spotText` computes them
 * from the warehouse so a data refresh cannot leave a stale statistic.
 * The autopilot may edit this object: headline, news, and which spots to show.
 */
export const FEATURED = {
  asOf: "2026-11-29",
  kicker: "Public interest",
  headline: "A school blast in Kunar leads the new day. It is not a battle-death count.",
  news: "On 29 Nov 2026 the day's page is still empty. The story crossing midnight is an explosion beside a school in Asadabad. The BBC reports 10 students killed. Officials blame a mining depot. Those deaths are not added to the series. The figures below are the warehouse, and 2026 battle deaths stay preliminary.",
  spots: [
    { code: "conflict_deaths", year: 2026, label: "2026 conflict, preliminary", focus: "AFG" },
    { code: "conflict_deaths", year: 2025, label: "2025 conflict", focus: "PSE" },
    { code: "conflict_deaths", year: 2026, label: "2026 conflict, preliminary", focus: "MMR" },
    { code: "temperature_anomaly", year: 2025, label: "2025 temperature" },
  ] as Spot[],
};

function topList(code: string, year: number, indicator: Indicator): string {
  const summary = yearSummary(code, year);
  if (!summary.top.length) return `No ${indicator.short.toLowerCase()} rows in ${year}.`;
  return summary.top
    .map((row) => `${row.name} ${formatWithUnit(row.value, indicator)}`)
    .join(", ");
}

export function spotText(spot: Spot): string {
  const indicator = indicatorByCode(spot.code);
  const summary = yearSummary(spot.code, spot.year);
  if (!summary.n) return `No ${indicator.name.toLowerCase()} rows in ${spot.year}.`;

  if (indicator.code === "temperature_anomaly" && summary.median !== null) {
    return `In ${spot.year}, ${summary.above} of ${summary.n} countries were warmer than their 1991–2020 average. Median anomaly ${formatValue(summary.median, indicator)} ${indicator.unit}.`;
  }

  if (indicator.code === "conflict_deaths") {
    const focus = spot.focus ? countryByCode(spot.focus) : undefined;
    const focusValue = spot.focus ? valueAt(spot.code, spot.focus, spot.year) : null;
    const prior =
      spot.focus && focusValue !== null ? priorPoint(spot.code, spot.focus, spot.year) : null;
    const focusBit =
      focus && focusValue !== null
        ? ` ${focus.name} ${formatWithUnit(focusValue, indicator)}${
            prior ? ` (prior ${formatWithUnit(prior.value, indicator)} in ${prior.year})` : ""
          }.`
        : "";
    const prelim = isPreliminary(spot.code, spot.year)
      ? " Preliminary partial-year count, not a finished total."
      : "";
    return `In ${spot.year}, highest battle-death tolls: ${topList(spot.code, spot.year, indicator)}.${focusBit}${prelim}`;
  }

  return `In ${spot.year}, ${summary.n} countries report ${indicator.name.toLowerCase()}. Highest: ${topList(spot.code, spot.year, indicator)}.`;
}
