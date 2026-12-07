import { useEffect, useRef, useState } from "react";
import { isDailyDate } from "@/lib/gpi/url-state";

export function DateSlider({
  marks,
  date,
  onScrub,
  onCommit,
  spanLabel,
}: {
  marks: string[];
  date: string;
  onScrub: (date: string) => void;
  onCommit: (date: string) => void;
  spanLabel?: string | null;
}) {
  const index = Math.max(0, marks.indexOf(date));
  const [playing, setPlaying] = useState(false);
  const indexRef = useRef(index);
  const scrubRef = useRef(onScrub);
  const commitRef = useRef(onCommit);
  indexRef.current = index;
  scrubRef.current = onScrub;
  commitRef.current = onCommit;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const next = marks[Math.min(marks.length - 1, indexRef.current + 1)];
      if (!next || next === marks[indexRef.current]) {
        setPlaying(false);
        commitRef.current(marks[indexRef.current] ?? date);
        return;
      }
      scrubRef.current(next);
    }, 420);
    return () => window.clearInterval(timer);
  }, [playing, marks, date]);

  function choose(position: number, commit: boolean) {
    const next = marks[position] ?? date;
    if (commit) onCommit(next);
    else onScrub(next);
  }

  return (
    <div className="day-controls">
      <div className="day-readout">
        <span data-date={date}>{formatMark(date)}</span>
        <span className="fine">
          {index + 1} of {marks.length}
          {spanLabel ? ` · ${spanLabel}` : isDailyDate(date) ? " · news day" : " · statistical year"}
        </span>
      </div>
      <div className="timeline">
        <div className="timeline-segments" aria-hidden="true">
          <span className="seg-year" />
          <span className={`seg-day day-count-${Math.min(marks.filter((mark) => isDailyDate(mark)).length, 80)}`} />
        </div>
        <input
          className="timeline-range"
          type="range"
          min={0}
          max={Math.max(marks.length - 1, 0)}
          step={1}
          value={index}
          aria-valuetext={formatMark(date)}
          aria-label="Timeline. Years run to November 2026, then each news day."
          onInput={(event) => choose(Number(event.currentTarget.value), false)}
          onPointerUp={(event) => choose(Number(event.currentTarget.value), true)}
          onKeyUp={(event) => {
            if (event.key.startsWith("Arrow") || event.key === "Home" || event.key === "End" || event.key === "PageUp" || event.key === "PageDown") {
              choose(Number(event.currentTarget.value), true);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "PageUp" || event.key === "PageDown") {
              event.preventDefault();
              const jump = event.key === "PageUp" ? -12 : 12;
              choose(Math.min(marks.length - 1, Math.max(0, index + jump)), false);
            }
          }}
        />
      </div>
      <div className="timeline-actions">
        <span className="fine">1930–2026 annual</span>
        <button type="button" className="text-button" aria-pressed={playing} onClick={() => setPlaying((current) => !current)}>
          {playing ? "Pause" : "Play"}
        </button>
        <span className="fine">Nov 2026–present daily</span>
      </div>
      <label className="day-calendar">
        <span>Calendar</span>
        <input
          type="date"
          onFocus={(event) => {
            const y = window.scrollY;
            requestAnimationFrame(() => window.scrollTo(0, y));
          }}
          min="1930-01-01"
          max={[...marks].reverse().find((mark) => isDailyDate(mark)) ?? "2026-12-31"}
          value={isDailyDate(date) ? date : `${date}-01-01`}
          onChange={(event) => {
            if (event.target.value) onCommit(event.target.value);
          }}
        />
      </label>
    </div>
  );
}

function formatMark(mark: string): string {
  const text = String(mark);
  if (text.length === 4) return text;
  const [year, month, day] = text.split("-").map(Number);
  return new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
