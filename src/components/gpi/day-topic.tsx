import { Link, useNavigate } from "@tanstack/react-router";
import { ReportView } from "@/components/gpi/report-view";
import { TopicDay } from "@/components/gpi/topic-day";
import { countryByCode } from "@/lib/gpi/model";
import type { ReportDetail, TopicDayPage } from "@/lib/gpi/reports";

export function DayTopic({
  topic,
  report,
  iso,
}: {
  topic: TopicDayPage;
  report: ReportDetail;
  iso?: string | null;
}) {
  const navigate = useNavigate();
  const country = iso ? countryByCode(iso) : null;
  const focused = country ? { ...report, focusIso: country.iso3 } : report;

  function openDay(next: string) {
    if (country) {
      void navigate({
        to: "/days/$day/$slug/$iso",
        params: { day: next, slug: topic.slug, iso: country.iso3 },
      });
      return;
    }
    void navigate({ to: "/days/$day/$slug", params: { day: next, slug: topic.slug } });
  }

  return (
    <>
      {country && (
        <p className="fine country-crumb">
          {country.name} ({country.iso3}).{" "}
          <Link to="/days/$day/$slug" params={{ day: topic.day, slug: topic.slug }}>
            Whole story for {topic.day}
          </Link>
          {" · "}
          <Link to="/countries/$iso" params={{ iso: country.iso3 }}>
            {country.name} statistics
          </Link>
        </p>
      )}
      <TopicDay topic={topic} iso={country?.iso3 ?? null} onDay={openDay} />
      <ReportView
        report={focused}
        embedded
        onCountry={(next) => {
          if (!countryByCode(next)) return;
          void navigate({
            to: "/days/$day/$slug/$iso",
            params: { day: topic.day, slug: topic.slug, iso: next },
          });
        }}
      />
    </>
  );
}
