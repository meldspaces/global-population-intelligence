import { useEffect, useState, type ReactNode } from "react";
import { countryByCode, type ChartMode } from "@/lib/gpi/model";

const MODES: { id: ChartMode; label: string }[] = [
  { id: "trend", label: "Trend" },
  { id: "area", label: "Area" },
  { id: "overlay", label: "Overlay" },
  { id: "scatter", label: "Scatter" },
  { id: "bars", label: "Rank" },
];

export function ChartSection({
  note,
  mode,
  onMode,
  compare,
  onCompare,
  options,
  log,
  onLog,
  logAllowed,
  countries,
  focusIso,
  onToggle,
  children,
}: {
  note?: string;
  mode: ChartMode;
  onMode: (mode: ChartMode) => void;
  compare: string | null;
  onCompare: (code: string | null) => void;
  options: { code: string; name: string }[];
  log: boolean;
  onLog: (on: boolean) => void;
  logAllowed: boolean;
  countries: string[];
  focusIso: string;
  onToggle?: (iso3: string) => void;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const focusName = countryByCode(focusIso)?.name ?? focusIso;
  const focusPinned = countries.includes(focusIso);

  useEffect(() => {
    if (!expanded) return;
    document.body.classList.add("chart-lock");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("chart-lock");
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  function hold(event: { preventDefault: () => void; currentTarget: HTMLButtonElement }) {
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
  }

  return (
    <section className={expanded ? "panel chart-panel is-expanded" : "panel chart-panel"} aria-label="Chart">
      <div className="panel-head">
        <h2>Chart</h2>
        {note && <p>{note}</p>}
        <button type="button" className="text-button chart-expand" aria-pressed={expanded} onClick={() => setExpanded((current) => !current)}>
          {expanded ? "Close chart" : "Full screen"}
        </button>
      </div>
      <div className="chart-tools">
        <div className="chip-row" role="group" aria-label="Chart type">
          {MODES.map((item) => (
            <button key={item.id} type="button" className="chip" aria-pressed={mode === item.id} onMouseDown={hold} onClick={() => onMode(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <label className="compare">
          Compare
          <select value={compare ?? ""} onChange={(event) => onCompare(event.target.value || null)}>
            <option value="">None</option>
            {options.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="text-button" aria-pressed={log} disabled={!logAllowed} onMouseDown={hold} onClick={() => onLog(!log)}>
          Log scale
        </button>
      </div>
      <ul className="chart-pins">
        {countries.map((iso) => (
          <li key={iso}>
            <button
              type="button"
              className="pin-toggle"
              data-iso={iso}
              aria-pressed="true"
              aria-label={`Unpin ${countryByCode(iso)?.name ?? iso}`}
              onMouseDown={hold}
              onClick={() => onToggle?.(iso)}
            >
              {countryByCode(iso)?.name ?? iso} ×
            </button>
          </li>
        ))}
        {!focusPinned && focusIso ? (
          <li>
            <button
              type="button"
              className="pin-toggle"
              data-iso={focusIso}
              aria-pressed="false"
              aria-label={`Pin ${focusName}`}
              disabled={!onToggle || countries.length >= 5}
              onMouseDown={hold}
              onClick={() => onToggle?.(focusIso)}
            >
              Pin {focusName}
            </button>
          </li>
        ) : null}
      </ul>
      {children}
    </section>
  );
}
