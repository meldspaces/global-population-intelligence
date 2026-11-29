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
  asOf: "2026-11-28",
  kicker: "Public interest",
  headline: "Gaza leads the day. Hunger warnings, not the climate talks, are the other story.",
  news: "On 28 Nov 2026 the public record leads with a strike on a clinic in Gaza City, with Sudan and Yemen named in a new FAO and WFP hunger warning, and with El Niño floods in Peru and Ecuador. Headlines are not causes. Every figure in this strip is calculated from the warehouse. Palestine has no calorie-supply row, so none is shown.",
  spots: [
    { code: "conflict_deaths", year: 2025, label: "2025 conflict", focus: "PSE" },
    { code: "conflict_deaths", year: 2025, label: "2025 conflict", focus: "SDN" },
    { code: "calorie_supply", year: 2024, label: "2024 calorie supply", focus: "SDN" },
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
