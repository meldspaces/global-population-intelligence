import { COUNTRY_LIMIT } from "@/lib/gpi/url-state";
import {
  INDICATORS,
  compareCountries,
  countryByCode,
  formatDelta,
  formatValue,
  formatWithUnit,
  indicatorByCode,
  ranking,
  type Indicator,
} from "@/lib/gpi/model";

function shareClass(value: number | null, peak: number): string {
  if (value === null || peak <= 0) return "share-0";
  const step = Math.max(0, Math.min(20, Math.round((Math.abs(value) / peak) * 20)));
  return `share-${step}`;
}

function gapText(value: number, baseline: number, indicator: Indicator): string {
  const delta = value - baseline;
  if (Math.abs(delta) < 1e-9) return "same";
  const body = formatValue(Math.abs(delta), indicator).replace(/^[+$−]/, "");
  const money = indicator.code === "gdp_per_capita" ? "$" : "";
  return `${delta > 0 ? "+" : "−"}${money}${body}`;
}

export function CountryRank({
  code,
  year,
  countries,
  onToggle,
}: {
  code: string;
  year: number;
  countries: string[];
  onToggle?: (iso3: string) => void;
}) {
  const indicator = indicatorByCode(code);
  const rows = ranking(code, year);
  const pinned = countries.slice(0, COUNTRY_LIMIT);
  const pinnedRows = pinned.map((iso) => rows.find((row) => row.iso3 === iso) ?? null);
  const top = rows.filter((row) => !pinned.includes(row.iso3)).slice(0, 8);
  const baseline = pinned[0] ?? "";
  const baselineName = countryByCode(baseline)?.name ?? baseline;
  const seriesCodes = [code, ...INDICATORS.map((item) => item.code).filter((item) => item !== code)];
  const comparison = pinned.length > 1 ? compareCountries(pinned, year, seriesCodes) : [];

  function pressPin(iso3: string) {
    if (!onToggle) return;
    onToggle(iso3);
  }

  return (
    <>
      <div className="panel-head">
        <h2>Highest in {year}</h2>
        <p>
          {indicator.unit} · {rows.length} countries
          {pinned.length ? ` · ${pinned.length} pinned` : ""}
        </p>
      </div>
      <p className="fine">
        <a href={indicator.sourceUrl}>{indicator.source}</a>. {indicator.citation}
      </p>
      <p className="fine">Pin a row to compare that country everywhere on the page. Five at most.</p>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">
            Countries ranked by {indicator.name} in {year}. Pin adds the country to the page.
          </caption>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Country</th>
              <th>Value</th>
              <th>Change</th>
              <th>Pin</th>
            </tr>
          </thead>
          <tbody>
            {pinned.map((iso, index) => {
              const row = pinnedRows[index];
              const rank = row ? rows.findIndex((item) => item.iso3 === iso) + 1 : null;
              return (
                <tr key={iso} className="is-pinned">
                  <td>{rank ?? "—"}</td>
                  <td>{row?.name ?? countryByCode(iso)?.name ?? iso}</td>
                  <td>{row ? formatWithUnit(row.value, indicator) : "No available data"}</td>
                  <td>{row ? formatDelta(row.value, row.previous) ?? "—" : "—"}</td>
                  <td>
                    <button
                      type="button"
                      className="pin-toggle"
                      data-iso={iso}
                      aria-pressed="true"
                      aria-label={`Unpin ${row?.name ?? iso}`}
                      onMouseDown={(event) => {
                        event.preventDefault();
                        event.currentTarget.focus({ preventScroll: true });
                      }}
                      onClick={() => pressPin(iso)}
                    >
                      Unpin
                    </button>
                  </td>
                </tr>
              );
            })}
            {top.map((row) => {
              const rank = rows.findIndex((item) => item.iso3 === row.iso3) + 1;
              const full = pinned.length >= COUNTRY_LIMIT;
              return (
                <tr key={row.iso3}>
                  <td>{rank}</td>
                  <td>{row.name}</td>
                  <td>{formatWithUnit(row.value, indicator)}</td>
                  <td>{formatDelta(row.value, row.previous) ?? "—"}</td>
                  <td>
                    <button
                      type="button"
                      className="pin-toggle"
                      data-iso={row.iso3}
                      aria-pressed="false"
                      aria-label={`Pin ${row.name}`}
                      disabled={!onToggle || full}
                      onMouseDown={(event) => {
                        event.preventDefault();
                        event.currentTarget.focus({ preventScroll: true });
                      }}
                      onClick={() => pressPin(row.iso3)}
                    >
                      Pin
                    </button>
                  </td>
                </tr>
              );
            })}
            {pinned.length === 0 && top.length === 0 && (
              <tr>
                <td colSpan={5}>
                  <span className="empty-data">No available data</span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {comparison.length > 0 && (
        <div className="country-compare">
          <h3>Side by side</h3>
          <p className="fine">
            Same year, one scale per series. The spread is the highest minus the lowest. A higher mark is the larger figure and a lower mark is the smaller. Not a cause.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Pinned countries compared across series in {year}</caption>
              <thead>
                <tr>
                  <th>Series</th>
                  {pinned.map((iso) => (
                    <th key={iso}>{countryByCode(iso)?.name ?? iso}</th>
                  ))}
                  <th>Spread</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => {
                  const series = indicatorByCode(row.code);
                  const peak = Math.max(...row.cells.map((cell) => (cell.value === null ? 0 : Math.abs(cell.value))));
                  const base = row.cells.find((cell) => cell.iso3 === baseline)?.value ?? null;
                  const marked = row.high !== row.low && row.spread !== null && row.spread > 0;
                  return (
                    <tr key={row.code} className={row.code === code ? "is-current" : undefined}>
                      <th scope="row">{series.short}</th>
                      {row.cells.map((cell) => {
                        const higher = marked && cell.iso3 === row.high;
                        const lower = marked && cell.iso3 === row.low;
                        return (
                          <td key={cell.iso3} className={higher ? "cmp-high" : lower ? "cmp-low" : undefined}>
                            {cell.value === null ? (
                              "No available data"
                            ) : (
                              <>
                                {formatValue(cell.value, series)}
                                <span className="cmp-track" aria-hidden="true">
                                  <span className={`cmp-meter ${shareClass(cell.value, peak)}`} />
                                </span>
                                {cell.iso3 === baseline ? (
                                  <span className="cmp-tag">baseline</span>
                                ) : base !== null ? (
                                  <span className="cmp-tag">
                                    {gapText(cell.value, base, series)} vs {baselineName}
                                  </span>
                                ) : null}
                                {higher && <span className="cmp-tag">highest</span>}
                                {lower && <span className="cmp-tag">lowest</span>}
                              </>
                            )}
                          </td>
                        );
                      })}
                      <td>{row.spread === null ? "—" : formatValue(row.spread, series)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
