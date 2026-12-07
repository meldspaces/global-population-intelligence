import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  contextAggregate,
  countryByCode,
  coverage,
  formatValue,
  indicatorByCode,
} from "@/lib/gpi/model";
import { markScroll } from "@/lib/gpi/keep-scroll";
import { countryList, dateYear, isDailyDate, parsePageSearch } from "@/lib/gpi/url-state";
import { relevantSeries } from "../../../scripts/topic-series.mjs";

function compactCount(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${sign}${(abs / 1_000).toFixed(1)}k`;
  return `${sign}${Math.round(abs).toLocaleString("en-US")}`;
}

export function SeriesTicker() {
  const href = useRouterState({ select: (state) => state.location.href });
  const navigate = useNavigate();
  const search = parsePageSearch(Object.fromEntries(new URLSearchParams(href.split("?")[1] ?? "")));
  const year = dateYear(search.date) ?? new Date().getUTCFullYear();
  const daily = !search.date || isDailyDate(search.date);
  const countries = countryList(search.country);
  const focus = countries[0] ?? "";
  const country = focus ? countryByCode(focus) : undefined;
  const placeLabel = countries.length > 1 ? `${countries.length} countries` : country ? country.name : "World";

  function choose(code: string) {
    markScroll();
    void navigate({ to: "/", search: { ...search, series: code }, resetScroll: false });
  }
  const preferred = search.topic ? relevantSeries(search.topic) : [];
  const rows = coverage();
  const ordered = preferred.length
    ? [...rows.filter((row) => preferred.includes(row.code)), ...rows.filter((row) => !preferred.includes(row.code))]
    : rows;

  return (
    <div className="series-ticker scroll-quiet" aria-label="Series">
      {ordered.map((row) => {
        const indicator = indicatorByCode(row.code);
        const carryForward = daily || year > row.maxYear;
        const reading = contextAggregate(row.code, countries, year, carryForward);
        const pressed = search.series === row.code;
        const kind = reading?.kind === "projection" ? "projection" : reading?.kind === "preliminary" ? "preliminary" : "";
        const figure = reading
          ? indicator.code === "population" || indicator.unit === "people" || indicator.unit === "deaths"
            ? compactCount(reading.value)
            : formatValue(reading.value, indicator)
          : "";
        const valueText = reading ? `${figure}, ${reading.year}${kind ? (kind === "preliminary" ? " prelim." : " proj.") : ""}` : "No available data";
        const spoken = [indicator.short, reading ? `${figure}, ${reading.year}` : "No available data", kind, placeLabel].filter(Boolean).join(", ");
        return (
          <button
            key={row.code}
            type="button"
            className={pressed ? "ticker-card is-on" : "ticker-card"}
            aria-pressed={pressed}
            aria-label={spoken}
            title={spoken}
            onMouseDown={(event) => {
              event.currentTarget.focus({ preventScroll: true });
            }}
            onClick={() => choose(row.code)}
          >
            <span className="ticker-name">{indicator.short}</span>
            <span className="ticker-value">{valueText}</span>
            <span className="ticker-meta">{placeLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
