import { Link, useNavigate } from "@tanstack/react-router";
import { ReportView } from "@/components/gpi/report-view";
import { TopicDay } from "@/components/gpi/topic-day";
import { countryByCode, type ChartMode } from "@/lib/gpi/model";
import type { ReportDetail, TopicDayPage } from "@/lib/gpi/reports";
import { markScroll } from "@/lib/gpi/keep-scroll";
import { pageHref, parsePageSearch, type PageSearch } from "@/lib/gpi/url-state";

export function DayTopic({
  topic,
  report,
  iso,
  countries = [],
  onToggleCountry,
  chartMode = null,
  compareCode,
  logOn = false,
  onChartMode,
  onCompare,
  onLog,
  chartScale = "raw",
  onChartScale,
  seriesCode = null,
  onSeries,
  search,
  pinnedYear,
}: {
  topic: TopicDayPage;
  report: ReportDetail;
  iso?: string | null;
  countries?: string[];
  onToggleCountry?: (iso3: string) => void;
  chartMode?: ChartMode | null;
  compareCode?: string | null;
  logOn?: boolean;
  onChartMode?: (mode: ChartMode) => void;
  onCompare?: (code: string | null) => void;
  onLog?: (on: boolean) => void;
  chartScale?: "raw" | "index" | "change";
  onChartScale?: (scale: "raw" | "index" | "change") => void;
  seriesCode?: string | null;
  onSeries?: (code: string) => void;
  search: PageSearch;
  pinnedYear?: number | null;
}) {
  const navigate = useNavigate();
  const country = iso ? countryByCode(iso) : null;
  const focused = country ? { ...report, focusIso: country.iso3 } : report;

  function openSearch(next: PageSearch) {
    markScroll();
    void navigate({
      to: "/",
      search: parsePageSearch({ ...search, ...next, topic: topic.slug }),
      resetScroll: false,
    });
  }

  function openDay(next: string) {
    openSearch({ date: next });
  }

  return (
    <>
      {country && (
        <p className="fine country-crumb">
          {country.name} ({country.iso3}).{" "}
          <Link to={pageHref({ ...search, date: topic.day, topic: topic.slug, country: undefined })} resetScroll={false}>Whole story for {topic.day}</Link>
          {" · "}
          <Link to={pageHref({ ...search, date: topic.day, topic: topic.slug, country: country.iso3 })} resetScroll={false}>
            {country.name} ({country.iso3})
          </Link>
        </p>
      )}
      <TopicDay topic={topic} iso={country?.iso3 ?? null} onDay={openDay} />
      <ReportView
        report={focused}
        embedded
        pinnedYear={pinnedYear}
        countries={countries}
        onToggleCountry={onToggleCountry}
        chartMode={chartMode}
        compareCode={compareCode}
        logOn={logOn}
        onChartMode={onChartMode}
        onCompare={onCompare}
        onLog={onLog}
        chartScale={chartScale}
        onChartScale={onChartScale}
        seriesCode={seriesCode}
        onSeries={onSeries}
      />
    </>
  );
}
