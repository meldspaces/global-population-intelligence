import { useEffect, useRef, useState, type ReactNode } from "react";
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
  compares,
  onCompare,
  scale,
  onScale,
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
  compares: string[];
  onCompare: (codes: string[]) => void;
  scale: "raw" | "index" | "change";
  onScale: (scale: "raw" | "index" | "change") => void;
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
  const comparesRef = useRef(compares);
  comparesRef.current = compares;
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
        <div className="chip-row" role="group" aria-label="Compare series">
          {options.map((item) => {
            const on = compares.includes(item.code);
            const full = !on && compares.length >= 4;
            return (
              <button
                key={item.code}
                type="button"
                className="chip series-choice"
                aria-pressed={on}
                disabled={full}
                onMouseDown={hold}
                onClick={() => {
                  const current = comparesRef.current;
                  const next = current.includes(item.code)
                    ? current.filter((code) => code !== item.code)
                    : [...current, item.code].slice(0, 4);
                  comparesRef.current = next;
                  onCompare(next);
                }}
              >
                {item.name}
              </button>
            );
          })}
        </div>
        <div className="chip-row" role="group" aria-label="Chart scale">
          {(
            [
              ["raw", "Raw"],
              ["index", "Indexed"],
              ["change", "Change"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" className="chip" aria-pressed={scale === id} onMouseDown={hold} onClick={() => onScale(id)}>
              {label}
            </button>
          ))}
        </div>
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
