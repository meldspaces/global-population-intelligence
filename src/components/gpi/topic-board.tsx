import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { ReportCard } from "@/lib/gpi/reports";
import { TopicIcon } from "@/components/gpi/topic-icon";

export function TopicBoard({
  day,
  days,
  reports,
  onDay,
}: {
  day: string | null;
  days: string[];
  reports: ReportCard[];
  onDay: (day: string) => void;
}) {
  const [active, setActive] = useState(reports[0]?.slug ?? "");
  useEffect(() => {
    setActive(reports[0]?.slug ?? "");
  }, [day]);

  const tabs = reports.slice(0, 10);
  const index = day ? days.indexOf(day) : -1;
  const first = days[0];
  const last = days[days.length - 1];

  return (
    <section className="topic-board" aria-label="Topics by day">
      {days.length > 0 && day && (
        <div className="day-controls">
          <div className="day-readout">
            <span>{formatDay(day)}</span>
            <span className="fine">
              {index + 1} of {days.length} recorded days
            </span>
          </div>
          <label className="day-slider">
            <span className="sr-only">Timelapse</span>
            <input
              type="range"
              min={0}
              max={Math.max(days.length - 1, 0)}
              step={1}
              value={Math.max(index, 0)}
              onChange={(event) => onDay(days[Number(event.target.value)] ?? day)}
            />
          </label>
          <label className="day-calendar">
            <span>Calendar</span>
            <input
              type="date"
              min={first}
              max={last}
              value={day}
              onChange={(event) => {
                if (event.target.value) onDay(event.target.value);
              }}
            />
          </label>
        </div>
      )}
      {tabs.length > 0 && (
        <>
          <div className="topic-rail" role="tablist" aria-label="Topics on this day">
            {tabs.map((report) => (
              <button
                key={report.slug}
                type="button"
                role="tab"
                id={`tab-${report.slug}`}
                aria-selected={active === report.slug}
                aria-controls={`card-${report.slug}`}
                className="topic-tab"
                onClick={() => {
                  setActive(report.slug);
                  document.getElementById(`card-${report.slug}`)?.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest",
                    inline: "nearest",
                  });
                }}
              >
                <TopicIcon name={report.iconKey} />
                <span>{report.contextLabel ?? report.tabLabel}</span>
              </button>
            ))}
          </div>
          <div className="mosaic">
            {tabs.map((report) => (
              <Link
                key={report.slug}
                id={`card-${report.slug}`}
                to="/days/$day/$slug"
                params={{ day: day ?? report.asOf, slug: report.slug }}
                role="tabpanel"
                aria-labelledby={`tab-${report.slug}`}
                className={`report-card span-${report.span}${active === report.slug ? " is-active" : ""}`}
                data-category={report.category}
              >
                <span className="report-kicker">
                  <TopicIcon name={report.iconKey} />
                  {report.category}
                  <span className="report-rank">Priority {report.priority}</span>
                </span>
                <strong>{report.contextLabel ?? report.tabLabel}</strong>
                <span className="report-dek">{report.findingSummary ?? report.dek}</span>
                {report.contextValue && (
                  <span className="report-context">
                    {report.contextValue}
                    {report.contextAligned ? " · same measure" : " · not the series"}
                  </span>
                )}
                <span className="report-meta">{report.asOf}</span>
              </Link>
            ))}
          </div>
        </>
      )}
      <p className="fine topic-note">
        Each day keeps its topics, including a topic that stays on top. The slider and the calendar read them back. A request is counted by page and day only. No address is stored.
      </p>
    </section>
  );
}

function formatDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}