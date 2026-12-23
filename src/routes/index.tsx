import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { DayRollup } from "@/components/gpi/day-rollup";
import { DayTopic } from "@/components/gpi/day-topic";
import { ReportView } from "@/components/gpi/report-view";
import { Dashboard } from "@/components/gpi/dashboard";
const MapView = lazy(() => import("@/components/gpi/map-view").then((mod) => ({ default: mod.MapView })));
import { SeriesIndex } from "@/components/gpi/series-index";
import { TopicBoard } from "@/components/gpi/topic-board";
import { DayStories, TopicFacts } from "@/components/gpi/topic-facts";
import { INDICATORS, countryByCode, indicatorByCode, type ChartMode } from "@/lib/gpi/model";
import statesJson from "../../public/geo/us-states.json";
import {
  getReport,
  getTopicDay,
  listDayCopy,
  listDayStories,
  listRuns,
  listSeriesIndex,
  listTopicDay,
  listTopicDeck,
  listTopicRedirects,
  type TopicDeckCard,
  type ReportDetail,
  type TopicDayPage,
} from "@/lib/gpi/reports";
import { markScroll, restoreScroll } from "@/lib/gpi/keep-scroll";
import { dayBrief, humanDate, humanizeCopy, publicSentence } from "@/lib/gpi/public-copy";
import { selectTopicContext } from "../../scripts/topic-select.mjs";
import { shareHead } from "../../scripts/share-meta.mjs";
import { compareList } from "../../scripts/page-url.mjs";
import { canonicalTopic } from "../../scripts/continuing-topics.mjs";
import { isVagueTitle } from "../../scripts/short-title.mjs";
import {
  dateYear,
  countryList,
  toggleCountryList,
  isDailyDate,
  pageHref,
  parsePageSearch,
  timelineMarks,
  topicSpanMarks,
  snapDate,
  type PageSearch,
} from "@/lib/gpi/url-state";

const emptyHome = {
  day: null as string | null,
  days: [] as string[],
  reports: [],
  stats: { sources: 0, news: 0, posts: 0, engagement: 0 },
  catalog: [],
  index: [],
  runs: [],
  warning: null as string | null,
  copy: { day: null as string | null, topics: [] as { slug: string; summary: string }[] },
  brief: null as string | null,
  stories: [] as { slug: string; label: string; title: string; url: string; summary: string | null; image: string | null; icon: string | null; publishedOn: string | null }[],
  detail: null as { topic: TopicDayPage | null; report: ReportDetail } | null,
  deck: [] as TopicDeckCard[],
  redirects: {} as Record<string, string>,
  canonicalTopic: undefined as string | undefined,
};

const pageCache = new Map<string, { at: number; value: Record<string, unknown> }>();
const inflight = new Map<string, Promise<unknown>>();

function newYorkToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

async function loadPage(deps: PageSearch, signal: AbortSignal) {
  const cacheKey = JSON.stringify(deps);
  const today = newYorkToday();
  try {
      const topics = await listTopicDay({ data: isDailyDate(deps.date) ? deps.date : null });
      const activeDay = deps.date ?? topics.day;
      const [index, runs, deck, copy, stories, redirects] = await Promise.all([
        listSeriesIndex().catch(() => []),
        listRuns().catch(() => []),
        listTopicDeck().catch(() => []),
        isDailyDate(activeDay) ? listDayCopy({ data: activeDay }).catch(() => ({ day: null, topics: [] })) : Promise.resolve({ day: null, topics: [] }),
        isDailyDate(activeDay) ? listDayStories({ data: activeDay }).catch(() => []) : Promise.resolve([]),
        listTopicRedirects().catch(() => ({})),
      ]);
      let detail: { topic: TopicDayPage | null; report: ReportDetail } | null = null;
      if (deps.topic && !INDICATORS.some((item) => item.code === deps.topic)) {
        const topic = isDailyDate(activeDay)
          ? await getTopicDay({ data: { day: activeDay, slug: deps.topic } }).catch(() => null)
          : null;
        const report = await getReport({
          data: { slug: deps.topic, ...(isDailyDate(activeDay) ? { day: activeDay } : {}) },
        }).catch(() => null);
        if (report) detail = { topic, report };
      }
      const warning = topics.days.length
        ? null
        : "No recorded day is in the warehouse yet. The map and the tables stay empty until a day is stored.";
      const topicSummary = deps.topic ? copy.topics.find((item) => item.slug === deps.topic)?.summary ?? null : null;
      const canonical = deps.topic ? canonicalTopic(deps.topic, redirects) : deps.topic;
      const value = { ...topics, index, runs, warning, detail, today, deck, copy, stories, redirects, canonicalTopic: canonical, brief: topicSummary || copy.day };
      if (signal.aborted) return value;
      if (pageCache.size > 48) {
        const oldest = [...pageCache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
        if (oldest) pageCache.delete(oldest[0]);
      }
      pageCache.set(cacheKey, { at: Date.now(), value });
      return value;
    } catch (error) {
      console.error("[reports] unavailable", error);
      return {
        ...emptyHome,
        today,
        warning: "The warehouse did not answer. Reload the page once the database is reachable.",
      };
    }
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): PageSearch => parsePageSearch(search),
  loaderDeps: ({ search }) => search,
  staleTime: 60_000,
  loader: async ({ deps, abortController }) => {
    const cacheKey = JSON.stringify(deps);
    const cached = pageCache.get(cacheKey);
    if (cached && Date.now() - cached.at < 60_000) return cached.value as never;
    const running = inflight.get(cacheKey);
    if (running) return running as never;
    const job = loadPage(deps, abortController.signal);
    inflight.set(cacheKey, job);
    try {
      return await job;
    } finally {
      if (inflight.get(cacheKey) === job) inflight.delete(cacheKey);
    }
  },
  pendingComponent: HomePending,
  pendingMs: 20_000,
  head: ({ loaderData, match }) => {
    const search = match.search as PageSearch;
    const topic = loaderData?.canonicalTopic || search.topic;
    const label = loaderData?.detail?.report?.title || loaderData?.detail?.topic?.label;
    const blurb = loaderData?.brief || loaderData?.detail?.report?.title || loaderData?.detail?.topic?.label;
    const seriesLabel = [search.series, ...(search.compare ? search.compare.split(",") : [])]
      .map((code) => (code && INDICATORS.some((item) => item.code === code) ? indicatorByCode(code).short : ""))
      .filter(Boolean)
      .join(", ");
    const shared = shareHead(
      { ...search, topic },
      { label: label ? publicSentence(String(label)) : "", summary: blurb ? publicSentence(String(blurb)) : "", seriesLabel },
    );
    return {
      meta: [
        { title: shared.title },
        { name: "description", content: shared.description },
        ...shared.meta,
      ],
      links: [{ rel: "canonical", href: shared.url }],
    };
  },
  component: Home,
  errorComponent: HomeError,
});

function HomePending() {
  return (
    <section className="topic-board" aria-busy="true" aria-live="polite">
      <p className="kicker">The day's news</p>
      <h1>Global Population Intelligence</h1>
      <p className="lede">Loading the recorded day, the map, and the tables.</p>
    </section>
  );
}

function HomeError({ error }: { error: unknown }) {
  const message = error instanceof Error && error.message ? error.message : "The page failed to load.";
  return (
    <section className="topic-board" role="alert">
      <p className="kicker">The day's news</p>
      <h1>Global Population Intelligence</h1>
      <p className="notice">{message}</p>
    </section>
  );
}

function Home() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const today = data.today;
  const activeDate = search.date ?? (isDailyDate(data.day) ? data.day : today);
  const [liveDate, setLiveDate] = useState(activeDate);
  const scrubTimer = useRef<number | null>(null);
  const searchRef = useRef(search);
  searchRef.current = search;
  useEffect(() => {
    setLiveDate(activeDate);
  }, [activeDate]);
  const daily = isDailyDate(liveDate);
  const selectedReport = search.topic ? data.reports.find((report) => report.slug === search.topic) : undefined;
  const detailTopic = data.detail && data.detail.topic?.slug === search.topic ? data.detail.topic : null;
  const topicDays = detailTopic?.days?.length ? detailTopic.days : selectedReport?.days ?? [];
  const historyStart = detailTopic?.historyStart ?? selectedReport?.historyStart ?? null;
  const topicMarks = search.topic && (topicDays.length > 0 || historyStart) ? topicSpanMarks(topicDays, historyStart) : null;
  const marks = topicMarks ?? timelineMarks(data.days, today);
  const countries = countryList(search.country);
  const primary = countries[0];
  const seriesCode = search.series && INDICATORS.some((item) => item.code === search.series) ? search.series : null;
  const compares = compareList(search.compare, seriesCode);
  const scale = search.scale === "index" || search.scale === "change" ? search.scale : "raw";
  const railReports = daily ? data.reports : [];
  function matchesCard(card: { slug: string; seriesCodes?: string[]; countries: { iso3: string }[] }) {
    if (search.topic && card.slug !== search.topic) return false;
    if (seriesCode && !(card.seriesCodes ?? []).includes(seriesCode)) return false;
    if (countries.length && !card.countries.some((place) => countries.includes(place.iso3))) return false;
    return true;
  }
  function mentions(report: { slug: string; focusIso?: string | null }) {
    const card = data.deck.find((item) => item.slug === report.slug);
    const named = card?.countries.map((place) => place.iso3) ?? [];
    return named.length ? named : report.focusIso ? [report.focusIso] : [];
  }
  const topicPills = railReports.filter((report) => !isVagueTitle(report.title));
  const filteredReports = topicPills.filter((report) => !search.topic || report.slug === search.topic);
  const states = search.region === "US" || Boolean(search.region?.startsWith("US-"));
  const draftRef = useRef<PageSearch | null>(null);
  const goTimer = useRef<number | null>(null);
  const stateFeatures = useMemo(() => {
    if (!states) return [];
    return (statesJson as { features: { type: "Feature"; properties: { code: string; name: string }; geometry: { type: string; coordinates: unknown } }[] }).features.map((feature) => ({
      type: "Feature" as const,
      geometry: feature.geometry,
      properties: {
        iso3: feature.properties.code,
        name: feature.properties.name,
        color: search.region === feature.properties.code ? "#8a3b16" : "#d7c4ae",
        valueLabel: feature.properties.name,
      },
    }));
  }, [states, search.region]);

  function go(next: PageSearch, replace: boolean, reset = false) {
    markScroll();
    const base = reset ? {} : (draftRef.current ?? searchRef.current);
    const parsed = parsePageSearch(reset ? next : { ...base, ...next });
    draftRef.current = parsed;
    if (goTimer.current) window.clearTimeout(goTimer.current);
    goTimer.current = window.setTimeout(() => {
      const value = draftRef.current;
      draftRef.current = null;
      if (!value) return;
      void navigate({ search: value, replace, resetScroll: false });
    }, 80);
  }
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("a, button, input, select, textarea, .map-frame, .map-canvas")) markScroll();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, []);
  useLayoutEffect(() => {
    restoreScroll();
  });

  function scrubDate(next: string) {
    setLiveDate(next);
    if (scrubTimer.current) window.clearTimeout(scrubTimer.current);
    scrubTimer.current = window.setTimeout(() => {
      go({ date: next }, true);
    }, 160);
  }

  function commitDate(next: string) {
    if (scrubTimer.current) window.clearTimeout(scrubTimer.current);
    const snapped = snapDate(next, marks);
    setLiveDate(snapped);
    go({ date: snapped }, false);
  }

  useEffect(() => {
    if (!search.topic) return;
    const canonical = canonicalTopic(search.topic, data.redirects ?? {});
    if (canonical && canonical !== search.topic) {
      go({ topic: canonical }, true);
      return;
    }
    if (data.detail?.report?.slug === search.topic || data.detail?.topic?.slug === search.topic) return;
    if (data.detail?.topic?.days?.length || data.detail?.topic?.historyStart) return;
    if (!isDailyDate(activeDate) || data.reports.length === 0) return;
    if (!data.reports.some((report) => report.slug === search.topic)) go({ topic: undefined }, true);
  }, [activeDate, search.topic, data.reports, data.detail, data.redirects]);

  function openTopic(slug: string) {
    const report = data.reports.find((item) => item.slug === slug);
    const card = data.deck.find((item) => item.slug === slug);
    const stories = data.stories.filter((story) => story.slug === slug);
    const summary = data.copy.topics.find((item) => item.slug === slug)?.summary ?? "";
    const detailLinks = data.detail?.report.slug === slug
      ? data.detail.report.links
          .filter((link) => link.kind !== "social")
          .map((link) => ({ title: link.title, summary: link.summary || link.excerpt || "" }))
      : [];
    const sources = [
      ...(report?.sources ?? []),
      ...detailLinks,
      ...stories.map((story) => ({ title: story.title, summary: story.summary || "" })),
      ...(report?.findingSummary ? [{ title: report.title, summary: report.findingSummary }] : []),
      ...(summary ? [{ title: report?.title || card?.title || slug, summary }] : []),
    ];
    const next = selectTopicContext({
      slug,
      countries: [...(report?.countries ?? []), ...(card?.countries.map((place) => place.iso3) ?? [])],
      focusIso: report?.focusIso ?? null,
      seriesCodes: report?.seriesCodes ?? [],
      days: report?.days?.length ? report.days : data.detail?.topic?.slug === slug ? data.detail.topic.days : [],
      historyStart: report?.historyStart ?? (data.detail?.topic?.slug === slug ? data.detail.topic.historyStart : null),
      sources,
      summary,
      title: report?.title || card?.title || "",
      dek: report?.dek || card?.dek || "",
    });
    go(next, false, true);
  }

  function toggleCountry(iso3: string) {
    const current = draftRef.current ?? searchRef.current;
    const selected = countryList(current.country);
    if (iso3.startsWith("US-")) {
      const withUsa = selected.includes("USA") ? selected : toggleCountryList(selected, "USA");
      go({ region: iso3, country: withUsa.join(",") }, false);
      return;
    }
    const next = toggleCountryList(selected, iso3);
    const region = current.region;
    go({
      country: next.join(",") || undefined,
      region: next.includes("USA") && region?.startsWith("US") ? region : undefined,
    }, false);
  }

  return (
    <>
      {data.warning && (
        <p className="notice" role="status">
          {data.warning}
        </p>
      )}
      <TopicBoard
        date={liveDate}
        marks={marks}
        countries={countries}
        reports={isDailyDate(liveDate) && liveDate === activeDate ? topicPills : []}
        hrefSearch={{ ...search, date: liveDate }}
        onOpenTopic={openTopic}
        onScrub={scrubDate}
        onCommit={commitDate}
        spanLabel={topicMarks ? "This topic" : null}
        onCountries={(isos) => go({ country: isos.join(",") || undefined, region: undefined }, false)}
        brief={
          liveDate === activeDate
            ? (search.topic
                ? data.copy.topics.find((item) => item.slug === search.topic)?.summary || publicSentence(data.detail?.report.title)
                : data.copy.day) || dayBrief(liveDate, railReports.map((report) => report.title))
            : null
        }
        chips={[
          ...countries.map((iso) => ({
            key: iso,
            label: countryByCode(iso)?.name ?? iso,
            onRemove: () => go({ country: countries.filter((item) => item !== iso).join(",") || undefined }, false),
          })),
          ...(search.region ? [{ key: "region", label: search.region.startsWith("US-") ? stateFeatures.find((feature) => feature.properties.iso3 === search.region)?.properties.name ?? search.region : "United States states", onRemove: () => go({ region: undefined }, false) }] : []),
          ...(search.topic ? [{ key: "topic", label: publicSentence(data.reports.find((report) => report.slug === search.topic)?.title) ?? publicSentence(data.deck.find((card) => card.slug === search.topic)?.title) ?? publicSentence(data.detail?.report.title) ?? search.topic, onRemove: () => go({ topic: undefined }, false) }] : []),
          ...(seriesCode ? [{ key: "series", label: indicatorByCode(seriesCode).short, onRemove: () => go({ series: undefined }, false) }] : []),
          ...(search.chart ? [{ key: "chart", label: { trend: "Trend", area: "Area", overlay: "Overlay", scatter: "Scatter", bars: "Rank" }[search.chart] ?? search.chart, onRemove: () => go({ chart: undefined }, false) }] : []),
          ...compares.map((code) => ({
            key: `compare-${code}`,
            label: indicatorByCode(code).short,
            onRemove: () => go({ compare: compares.filter((item) => item !== code).join(",") || undefined }, false),
          })),
          ...(search.log === "1" ? [{ key: "log", label: "Log scale", onRemove: () => go({ log: undefined }, false) }] : []),
          ...(search.sort ? [{ key: "sort", label: { interest: "Interest", recency: "Recency", coverage: "Coverage" }[search.sort] ?? search.sort, onRemove: () => go({ sort: undefined }, false) }] : []),
          ...(search.q ? [{ key: "q", label: search.q, onRemove: () => go({ q: undefined }, false) }] : []),
          ...(search.date ? [{ key: "date", label: humanDate(search.date), onRemove: () => go({ date: undefined }, false) }] : []),
        ]}
        afterRail={
          <>
            {daily && liveDate === activeDate && (
              <DayRollup
                day={liveDate}
                reports={filteredReports}
                countriesNamed={new Set(filteredReports.flatMap((report) => mentions(report))).size}
                sources={data.stats?.sources ?? 0}
                news={data.stories.filter((story) => filteredReports.some((report) => report.slug === story.slug)).length}
                engagement={data.stats?.engagement ?? 0}
              />
            )}
            {data.detail?.topic && data.detail.topic.day === liveDate && (
              <DayTopic
                topic={data.detail.topic}
                report={data.detail.report}
                iso={primary}
                countries={countries}
                onToggleCountry={toggleCountry}
                chartMode={(search.chart as ChartMode | undefined) ?? null}
                compareCode={search.compare ?? null}
                logOn={search.log === "1"}
                onChartMode={(mode) => go({ chart: mode }, true)}
                onCompare={(code) => go({ compare: code || undefined, scale: search.scale }, true)}
                onLog={(on) => go({ log: on ? "1" : undefined }, true)}
                chartScale={scale}
                onChartScale={(next) => go({ scale: next === "raw" ? undefined : next }, true)}
                seriesCode={seriesCode}
                onSeries={(code) => go({ series: code, compare: compares.filter((item) => item !== code).join(",") || undefined }, true)}
                search={{ ...search, date: liveDate }}
                pinnedYear={dateYear(liveDate)}
              />
            )}
            {data.detail?.report && !data.detail.topic && (
              <ReportView
                report={data.detail.report}
                embedded
                pinnedYear={dateYear(liveDate)}
                countries={countries}
                onToggleCountry={toggleCountry}
                chartMode={(search.chart as ChartMode | undefined) ?? null}
                compareCode={search.compare ?? null}
                logOn={search.log === "1"}
                onChartMode={(mode) => go({ chart: mode }, true)}
                onCompare={(code) => go({ compare: code || undefined }, true)}
                onLog={(on) => go({ log: on ? "1" : undefined }, true)}
                chartScale={scale}
                onChartScale={(next) => go({ scale: next === "raw" ? undefined : next }, true)}
                seriesCode={seriesCode}
                onSeries={(code) => go({ series: code, compare: compares.filter((item) => item !== code).join(",") || undefined }, true)}
              />
            )}
            {search.topic && daily && liveDate === activeDate && !data.detail && !seriesCode && (
              <p className="fine">No available data</p>
            )}
          </>
        }
      />
      {countries.includes("USA") && (
        <button type="button" className="drill-toggle" onClick={() => go({ region: states ? undefined : "US" }, false)}>
          {states ? "Countries" : "States"}
        </button>
      )}
      <Suspense fallback={<div className="map-card map-wide"><div className="map-frame"><p className="map-fallback">Drawing countries…</p></div></div>}>
      <MapView
        wide
        code={seriesCode || "population"}
        carryForward={daily}
        year={dateYear(liveDate) ?? 2024}
        focus={primary ?? ""}
        stateFocus={search.region?.startsWith("US-") ? search.region : null}
        selected={
          countries.length
            ? countries
            : search.topic
              ? mentions({ slug: search.topic, focusIso: data.detail?.report.focusIso })
              : []
        }
        fitTo={search.region?.startsWith("US-") ? [search.region] : countries}
        activity={undefined}
        asOf={daily ? liveDate : null}
        subnational={stateFeatures}
        places={(countries.length ? filteredReports : railReports).reduce<Record<string, { name: string; summary: string; topics: { slug: string; title: string; href: string }[] }>>((bucket, report) => {
          const card = data.deck.find((item) => item.slug === report.slug);
          const named = card?.countries.map((item) => item.iso3) ?? [];
          const isos = named.length ? named : report.focusIso ? [report.focusIso] : [];
          for (const iso of isos) {
            const current = bucket[iso] ?? { name: countryByCode(iso)?.name ?? iso, summary: "", topics: [] };
            if (!current.topics.some((topic) => topic.slug === report.slug)) {
              current.topics.push({
                slug: report.slug,
                title: publicSentence(report.tabLabel) ?? publicSentence(report.title) ?? report.slug,
                href: pageHref({ ...search, date: liveDate, topic: report.slug, country: iso }),
              });
            }
            current.summary = current.topics.map((topic) => topic.title).slice(0, 2).join(" ");
            bucket[iso] = current;
          }
          return bucket;
        }, {})}
        onSelect={toggleCountry}
      />
      </Suspense>
      {!search.topic && daily && liveDate === activeDate && (
        <DayStories
          day={liveDate}
          stories={
            !search.topic && !seriesCode && countries.length === 0
              ? data.stories
              : data.stories.filter((story) => data.deck.some((card) => card.slug === story.slug && matchesCard(card)))
          }
          search={{ ...search, date: liveDate }}
        />
      )}
      {data.detail && liveDate === activeDate && <TopicFacts report={data.detail.report} search={{ ...search, date: liveDate }} />}
      <details className="warehouse-more" open={!daily}>
        <summary>Series on file</summary>
        <SeriesIndex rows={seriesCode ? data.index.filter((row) => row.code === seriesCode) : data.index} />
      </details>
      <Dashboard
        pinnedYear={dateYear(liveDate)}
        pinnedFocus={primary}
        pinnedCountries={countries}
        pinnedCode={seriesCode}
        onToggleCountry={toggleCountry}
        pinnedMode={(search.chart as ChartMode | undefined) ?? null}
        pinnedCompare={search.compare ?? null}
        pinnedLog={search.log === "1"}
        pinnedScale={scale}
        onMode={(mode) => go({ chart: mode }, true)}
        onCompare={(code) => go({ compare: code || undefined }, true)}
        onLog={(on) => go({ log: on ? "1" : undefined }, true)}
        onSeries={(code) => go({ series: code, compare: compares.filter((item) => item !== code).join(",") || undefined }, true)}
        onScale={(next) => go({ scale: next === "raw" ? undefined : next }, true)}
      />
    </>
  );
}
