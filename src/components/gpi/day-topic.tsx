import { Link, useNavigate } from "@tanstack/react-router";
import { ReportView } from "@/components/gpi/report-view";
import { TopicDay } from "@/components/gpi/topic-day";
import { countryByCode } from "@/lib/gpi/model";
import type { ReportDetail, TopicDayPage } from "@/lib/gpi/reports";
import { pageHref, type PageSearch } from "@/lib/gpi/url-state";

export function DayTopic({
  topic,
  report,
  iso,
  search,
  pinnedYear,
}: {
  topic: TopicDayPage;
  report: ReportDetail;
  iso?: string | null;
  search: PageSearch;
  pinnedYear?: number | null;
}) {
  const navigate = useNavigate();
  const country = iso ? countryByCode(iso) : null;
  const focused = country ? { ...report, focusIso: country.iso3 } : report;

  function openSearch(next: PageSearch) {
    void navigate({ href: pageHref({ ...search, ...next, topic: topic.slug }) });
  }

  function openDay(next: string) {
    openSearch({ date: next });
  }

  return (
    <>
      {country && (
        <p className="fine country-crumb">
          {country.name} ({country.iso3}).{" "}
          <Link to={pageHref({ ...search, date: topic.day, topic: topic.slug, country: undefined })}>Whole story for {topic.day}</Link>
          {" · "}
          <Link to={pageHref({ ...search, date: topic.day, topic: topic.slug, country: country.iso3 })}>
            {country.name} ({country.iso3})
          </Link>
        </p>
      )}
      <TopicDay topic={topic} iso={country?.iso3 ?? null} onDay={openDay} />
      <ReportView
        report={focused}
        embedded
        pinnedYear={pinnedYear}
        onCountry={(next) => {
          if (!countryByCode(next)) return;
          openSearch({ date: topic.day, country: next });
        }}
      />
    </>
  );
}
