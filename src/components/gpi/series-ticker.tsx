import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  countryByCode,
  countrySpan,
  coverage,
  formatWithUnit,
  indicatorByCode,
  valueAt,
} from "@/lib/gpi/model";
import { countryList, dateYear, parsePageSearch } from "@/lib/gpi/url-state";

export function SeriesTicker() {
  const href = useRouterState({ select: (state) => state.location.href });
  const navigate = useNavigate();
  const search = parsePageSearch(Object.fromEntries(new URLSearchParams(href.split("?")[1] ?? "")));
  const year = dateYear(search.date) ?? new Date().getUTCFullYear();
  const focus = countryList(search.country)[0] ?? "";
  const country = focus ? countryByCode(focus) : undefined;

  function choose(code: string) {
    void navigate({ to: "/", search: { ...search, series: code } });
  }

  return (
    <div className="series-ticker" aria-label="Series">
      {coverage().map((row) => {
        const indicator = indicatorByCode(row.code);
        const reading = focus ? valueAt(row.code, focus, year) : null;
        const span = focus ? countrySpan(row.code, focus) : null;
        const pressed = search.series === row.code;
        return (
          <button
            key={row.code}
            type="button"
            className={pressed ? "ticker-card is-on" : "ticker-card"}
            aria-pressed={pressed}
            onClick={() => choose(row.code)}
          >
            <span className="ticker-name">{indicator.short}</span>
            <span className="ticker-value">{reading === null ? "No available data" : formatWithUnit(reading, indicator)}</span>
            <span className="ticker-meta">
              {country ? country.name : "All countries"}
              {span ? ` · ${span.minYear}–${span.maxYear}` : ""}
            </span>
          </button>
        );
      })}
    </div>
  );
}
