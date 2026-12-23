import { createServerFn } from "@tanstack/react-start";
import { publicTopicTitle, shortTitle, wordCount } from "../../../scripts/short-title.mjs";
import { storedTitle } from "../../../scripts/topic-names.mjs";
export type ReportCard = {
  slug: string;
  title: string;
  dek: string;
  tabLabel: string;
  category: string;
  iconKey: string;
  priority: number;
  evidence: number;
  asOf: string;
  span: string;
  seriesCodes: string[];
  contextLabel: string | null;
  contextValue: string | null;
  contextAligned: boolean | null;
  contextNote: string | null;
  findingSummary: string | null;
  pageDay?: string | null;
  focusIso?: string | null;
  days: string[];
  historyStart: number | null;
  countries: string[];
  sources: { title: string; summary: string }[];
};

export type DayStats = {
  sources: number;
  news: number;
  posts: number;
  engagement: number;
};

export type TopicDay = {
  day: string | null;
  days: string[];
  reports: ReportCard[];
  stats: DayStats;
};

export type AnalysisBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "stat_year"; series: string; year: number }
  | { type: "stat_top"; series: string; year: number; n: number }
  | { type: "stat_focus"; series: string; year: number; iso: string };

export type ReportLink = {
  kind: string;
  title: string;
  url: string;
  author: string | null;
  account: string | null;
  publishedOn: string | null;
  excerpt: string | null;
  relevance: number;
  relevanceReason: string;
  biasAuthor: string;
  biasAccount: string;
  biasPost: string;
  biasRater: string | null;
  biasCheckedOn: string | null;
  forDay: boolean;
  ogImage: string | null;
  faviconUrl: string | null;
  summary: string | null;
  linkStatus: string | null;
  postId: string | null;
  engagements: number | null;
  postedAt: string | null;
};

export type ReportPerson = {
  name: string;
  role: string;
  sourceTitle: string;
  sourceUrl: string;
  photoUrl: string | null;
  wikiUrl: string | null;
};

export type ReportDetail = ReportCard & {
  focusIso: string | null;
  focusYear: number | null;
  analysis: AnalysisBlock[];
  links: ReportLink[];
  people: ReportPerson[];
  finding: string | null;
  observedDay: string | null;
};

function asArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") return value.replace(/[{}]/g, "").split(",").filter(Boolean);
  return [];
}

function card(row: Record<string, unknown>): ReportCard {
  const rawTitle = String(row.title ?? "");
  const rawTab = String(row.tab_label ?? rawTitle);
  const long = wordCount(rawTab) > wordCount(rawTitle) ? rawTab : rawTitle;
  const title = publicTopicTitle(
    long,
    String(row.dek ?? row.finding_summary ?? ""),
    String(row.slug ?? ""),
    storedTitle(String(row.slug ?? "")),
  );
  const dek = wordCount(long) > 5 ? long : String(row.dek ?? "");
  return {
    slug: String(row.slug),
    title,
    dek,
    tabLabel: title,
    category: String(row.category),
    iconKey: String(row.icon_key),
    priority: Number(row.priority),
    evidence: Number(row.evidence),
    asOf: String(row.as_of).slice(0, 10),
    span: String(row.span),
    seriesCodes: asArray(row.series_codes),
    contextLabel: row.context_label ? String(row.context_label) : null,
    contextValue: row.context_value ? String(row.context_value) : null,
    contextAligned: row.context_aligned == null ? null : Boolean(row.context_aligned),
    contextNote: row.context_note ? String(row.context_note) : null,
    findingSummary: row.finding_summary ? String(row.finding_summary) : null,
    focusIso: row.context_focus ? String(row.context_focus) : row.focus_iso ? String(row.focus_iso) : null,
    days: [],
    historyStart: null,
    countries: [],
    sources: [],
  };
}

function snapDay(days: string[], requested: string | null): string {
  const latest = days[days.length - 1];
  if (!requested) return latest;
  if (days.includes(requested)) return requested;
  const target = Date.parse(requested);
  let best = latest;
  let bestDist = Infinity;
  for (const day of days) {
    const dist = Math.abs(Date.parse(day) - target);
    if (dist < bestDist) {
      best = day;
      bestDist = dist;
    }
  }
  return best;
}

export const listTopicDay = createServerFn({ method: "GET" })
  .validator((day: string | null) => {
    if (day !== null && !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("Bad day");
    return day;
  })
  .handler(async ({ data: requested }): Promise<TopicDay> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const dayRows = await sql<{ day: string }>`
      select observed_on::text as day
      from interest_findings
      group by observed_on
      order by observed_on
    `;
    const days = dayRows.map((row) => String(row.day).slice(0, 10));
    if (!days.length) return { day: null, days: [], reports: [], stats: { sources: 0, news: 0, posts: 0, engagement: 0 } };
    const day = snapDay(days, requested);
    // At most 10 tabs. The daily pass records at least 5, from that day's public interest.
    const rows = await sql<Record<string, unknown>>`
      select r.slug, r.title, r.dek, coalesce(f.topic, r.title) as tab_label,
             r.category, r.icon_key, f.priority, r.evidence,
             f.observed_on::text as as_of, r.span, r.series_codes, r.focus_iso,
             c.label as context_label, c.value_text as context_value,
             c.aligned as context_aligned, c.note as context_note,
             c.focus_iso as context_focus,
             f.summary as finding_summary
      from reports r
      join (
        select distinct on (f.report_slug)
               f.report_slug, coalesce(i.score, f.priority) as priority, f.observed_on, f.topic, f.summary
        from interest_findings f
        join dim_date d on d.date_key = f.date_key and d.grain = 'day'
        join dim_topic t on t.slug = f.topic_slug
        left join topic_interest i
          on i.topic_slug = t.slug and i.date_key = d.date_key
        where d.day = cast(${day} as date)
        order by f.report_slug, coalesce(i.score, f.priority) desc
      ) f on f.report_slug = r.slug
      left join topic_context c on c.report_slug = r.slug and c.observed_on = f.observed_on
      where coalesce(r.span, 'regular') not in ('minor', 'redirect')
      order by f.priority desc
      limit 10
    `;
    let stats: DayStats = { sources: 0, news: 0, posts: 0, engagement: 0 };
    try {
      const [count] = await sql<{ sources: number; news: number; posts: number; engagement: number }>`
        select
          count(*) filter (where l.kind in ('data', 'article'))::int as sources,
          count(*) filter (where l.kind not in ('data', 'social'))::int as news,
          count(*) filter (where l.kind = 'social')::int as posts,
          coalesce(sum(l.engagements) filter (where l.kind = 'social'), 0)::int as engagement
        from report_links l
        join reports r on r.id = l.report_id
        join interest_findings f on f.report_slug = r.slug and f.observed_on = cast(${day} as date)
      `;
      if (count) stats = { sources: Number(count.sources) || 0, news: Number(count.news) || 0, posts: Number(count.posts) || 0, engagement: Number(count.engagement) || 0 };
    } catch {
      stats = { sources: 0, news: 0, posts: 0, engagement: 0 };
    }
    const reports = rows.map(card);
    const slugs = reports.map((report) => report.slug);
    if (slugs.length) {
      try {
        const [spans, history, places, links] = await Promise.all([
          sql.query<{ report_slug: string; day: string }>(
            `select report_slug, observed_on::text as day
             from interest_findings
             where report_slug = any($1::text[])
             order by observed_on`,
            [slugs],
          ),
          sql.query<{ slug: string; history_start: number | null }>(
            `select slug, history_start from dim_topic where slug = any($1::text[])`,
            [slugs],
          ),
          sql.query<{ slug: string; iso3: string }>(
            `select topic_slug as slug, country_code as iso3
             from topic_country
             where topic_slug = any($1::text[])
             group by topic_slug, country_code
             order by topic_slug, sum(mentions) desc, country_code`,
            [slugs],
          ),
          sql.query<{ slug: string; title: string; summary: string }>(
            `select r.slug, l.title, coalesce(l.summary, l.excerpt, '') as summary
             from report_links l
             join reports r on r.id = l.report_id
             where r.slug = any($1::text[])
               and l.kind <> 'social'
             order by l.relevance desc`,
            [slugs],
          ),
        ]);
        const daysBySlug = new Map<string, string[]>();
        for (const span of spans) {
          const list = daysBySlug.get(span.report_slug) ?? [];
          const day = String(span.day).slice(0, 10);
          if (!list.includes(day)) list.push(day);
          daysBySlug.set(span.report_slug, list);
        }
        const historyBySlug = new Map(history.map((row) => [row.slug, row.history_start == null ? null : Number(row.history_start)]));
        const countriesBySlug = new Map<string, string[]>();
        for (const place of places) {
          const list = countriesBySlug.get(place.slug) ?? [];
          if (list.length < 5) list.push(place.iso3);
          countriesBySlug.set(place.slug, list);
        }
        const sourcesBySlug = new Map<string, { title: string; summary: string }[]>();
        for (const link of links) {
          const list = sourcesBySlug.get(link.slug) ?? [];
          if (list.length < 8) list.push({ title: link.title, summary: link.summary });
          sourcesBySlug.set(link.slug, list);
        }
        for (const report of reports) {
          report.days = daysBySlug.get(report.slug) ?? [];
          report.historyStart = historyBySlug.get(report.slug) ?? null;
          report.countries = countriesBySlug.get(report.slug) ?? [];
          report.sources = sourcesBySlug.get(report.slug) ?? [];
        }
      } catch (error) {
        console.error("[reports] topic context", error);
      }
    }
    return { day, days, reports, stats };
  });

export type TopicDeckCard = {
  slug: string;
  title: string;
  dek: string;
  category: string;
  iconKey: string;
  rankIndex: number;
  rankScore: number;
  pageDay: string | null;
  countries: { iso3: string; mentions: number }[];
  seriesCodes: string[];
  bias: { left: number; center: number; right: number; unrated: number };
  sentiment: { emotion: string; score: number }[];
};

export const listTopicDeck = createServerFn({ method: "GET" }).handler(async (): Promise<TopicDeckCard[]> => {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<Record<string, unknown>>`
    select r.slug, r.title, r.dek, r.category, r.icon_key, r.series_codes,
           coalesce(i.rank_index, 0) as rank_index,
           coalesce(i.rank_score, r.priority) as rank_score,
           f.observed_on::text as page_day,
           coalesce(b.left_share, 0) as left_share,
           coalesce(b.center_share, 0) as center_share,
           coalesce(b.right_share, 0) as right_share,
           coalesce(b.unrated_share, 100) as unrated_share
    from reports r
    join dim_topic t on t.slug = r.slug
    left join lateral (
      select observed_on from interest_findings
      where topic_slug = t.slug
      order by observed_on desc, priority desc
      limit 1
    ) f on true
    left join topic_interest i on i.topic_slug = t.slug and i.observed_on = f.observed_on
    left join topic_bias_mix b on b.topic_slug = t.slug and b.observed_on = f.observed_on
    order by coalesce(i.rank_index, 1000), r.priority desc, r.slug
  `;
  const places = await sql<{ slug: string; iso3: string; mentions: number }>`
    select topic_slug as slug, country_code as iso3, sum(mentions)::int as mentions
    from topic_country
    group by topic_slug, country_code
    order by topic_slug, mentions desc, country_code
  `;
  const moods = await sql<{ slug: string; emotion: string; score: number }>`
    select distinct on (report_slug, emotion) report_slug as slug, emotion, score
    from topic_sentiment
    order by report_slug, emotion, observed_on desc
  `;
  const bySlug = new Map<string, { iso3: string; mentions: number }[]>();
  for (const place of places) {
    const list = bySlug.get(place.slug) ?? [];
    list.push({ iso3: place.iso3, mentions: Number(place.mentions) });
    bySlug.set(place.slug, list);
  }
  const moodBySlug = new Map<string, { emotion: string; score: number }[]>();
  for (const mood of moods) {
    const list = moodBySlug.get(mood.slug) ?? [];
    list.push({ emotion: mood.emotion, score: Number(mood.score) });
    moodBySlug.set(mood.slug, list);
  }
  return rows.map((row) => ({
    slug: String(row.slug),
    title: String(row.title),
    dek: String(row.dek),
    category: String(row.category),
    iconKey: String(row.icon_key),
    rankIndex: Number(row.rank_index) || 0,
    rankScore: Number(row.rank_score) || 0,
    pageDay: row.page_day ? String(row.page_day).slice(0, 10) : null,
    countries: bySlug.get(String(row.slug)) ?? [],
    seriesCodes: asArray(row.series_codes),
    bias: {
      left: Number(row.left_share) || 0,
      center: Number(row.center_share) || 0,
      right: Number(row.right_share) || 0,
      unrated: Number(row.unrated_share) || 0,
    },
    sentiment: moodBySlug.get(String(row.slug)) ?? [],
  }));
});

export type DayStory = {
  slug: string;
  label: string;
  title: string;
  url: string;
  summary: string | null;
  image: string | null;
  icon: string | null;
  publishedOn: string | null;
};

export const listDayStories = createServerFn({ method: "GET" })
  .validator((day: string | null) => {
    if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("Bad day");
    return day;
  })
  .handler(async ({ data: day }): Promise<DayStory[]> => {
    if (!day) return [];
    try {
      const { getSql } = await import("@/lib/db");
      const sql = await getSql();
      const rows = await sql<Record<string, unknown>>`
        select r.slug, coalesce(f.topic, r.title) as tab_label, l.title, l.url, l.summary, l.og_image, l.favicon_url, l.published_on::text as published_on
        from report_links l
        join reports r on r.id = l.report_id
        join dim_topic t on t.slug = r.slug
        join interest_findings f on f.topic_slug = t.slug and f.observed_on = cast(${day} as date)
        join dim_date d on d.date_key = f.date_key and d.day = cast(${day} as date)
        where l.kind <> 'social' and l.kind <> 'data'
          and l.relevance >= 60
          and coalesce(l.link_status, 'live') <> 'dead'
          and coalesce(r.span, 'regular') not in ('minor', 'redirect')
        order by l.published_on desc nulls last, l.relevance desc, l.title
        limit 10
      `;
      return rows.map((row) => ({
        slug: String(row.slug),
        label: publicTopicTitle(String(row.tab_label), String(row.title), String(row.slug), storedTitle(String(row.slug))),
        title: String(row.title),
        url: String(row.url),
        summary: row.summary ? String(row.summary) : null,
        image: row.og_image ? String(row.og_image) : null,
        icon: row.favicon_url ? String(row.favicon_url) : null,
        publishedOn: row.published_on ? String(row.published_on).slice(0, 10) : null,
      }));
    } catch {
      return [];
    }
  });

export const listDayCopy = createServerFn({ method: "GET" })
  .validator((day: string | null) => {
    if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("Bad day");
    return day;
  })
  .handler(async ({ data: day }): Promise<{ day: string | null; topics: { slug: string; summary: string }[] }> => {
    if (!day) return { day: null, topics: [] };
    try {
      const { getSql } = await import("@/lib/db");
      const sql = await getSql();
      const days = await sql<{ summary: string }>`
        select summary from day_briefs
        join dim_date d on d.date_key = day_briefs.date_key and d.day = cast(${day} as date)
      `;
      const topics = await sql<{ slug: string; summary: string }>`
        select topic_slug as slug, summary
        from topic_briefs
        join dim_date d on d.date_key = topic_briefs.date_key and d.day = cast(${day} as date)
        where topic_slug is not null
      `;
      return {
        day: days[0]?.summary ?? null,
        topics: topics.map((row) => ({ slug: row.slug, summary: row.summary })),
      };
    } catch {
      return { day: null, topics: [] };
    }
  });

export const listSubdivisions = createServerFn({ method: "GET" }).handler(async () => {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<{ code: string; name: string; kind: string }>`
    select code, name, kind from subdivisions where country_iso3 = 'USA' order by name
  `;
  return rows.map((row) => ({ code: row.code, name: row.name, kind: row.kind }));
});

export const listMaintained = createServerFn({ method: "GET" }).handler(async (): Promise<ReportCard[]> => {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<Record<string, unknown>>`
    select r.slug, r.title, r.dek, r.tab_label, r.category, r.icon_key, r.priority, r.evidence,
           coalesce(f.observed_on, r.as_of)::text as as_of, r.span, r.series_codes,
           c.label as context_label, c.value_text as context_value,
           c.aligned as context_aligned, c.note as context_note,
           c.focus_iso as context_focus,
           f.summary as finding_summary,
           f.observed_on::text as page_day
    from reports r
    left join lateral (
      select topic, summary, observed_on
      from interest_findings
      where report_slug = r.slug
      order by observed_on desc, priority desc
      limit 1
    ) f on true
    left join topic_context c on c.report_slug = r.slug and c.observed_on = f.observed_on
    order by r.priority desc, r.slug
  `;
  return rows.map((row) => ({
    ...card(row),
    pageDay: row.page_day ? String(row.page_day).slice(0, 10) : null,
  }));
});

export type SeriesIndexRow = {
  code: string;
  minYear: number;
  maxYear: number;
  countries: number;
  points: number;
  latestCountries: number;
  sourceUrl: string;
  note: string;
  checkedOn: string;
};

export const listTopicRedirects = createServerFn({ method: "GET" }).handler(async (): Promise<Record<string, string>> => {
  try {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ old_slug: string; new_slug: string }>`select old_slug, new_slug from topic_redirects`;
    const map: Record<string, string> = {};
    for (const row of rows) map[row.old_slug] = row.new_slug;
    return map;
  } catch {
    return {};
  }
});

export const listSeriesIndex = createServerFn({ method: "GET" }).handler(async (): Promise<SeriesIndexRow[]> => {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<Record<string, unknown>>`
    select distinct on (series_code)
           series_code, min_year, max_year, countries, points, latest_countries,
           source_url, quality_note, observed_on::text as checked_on
    from series_index
    order by series_code, observed_on desc
  `;
  return rows.map((row) => ({
    code: String(row.series_code),
    minYear: Number(row.min_year),
    maxYear: Number(row.max_year),
    countries: Number(row.countries),
    points: Number(row.points),
    latestCountries: Number(row.latest_countries),
    sourceUrl: String(row.source_url),
    note: String(row.quality_note),
    checkedOn: String(row.checked_on).slice(0, 10),
  }));
});

export type RunReport = {
  day: string;
  sources: string;
  changes: string;
  bugfixes: string;
  gaps: string;
  pipelineNote: string | null;
};

export const listRuns = createServerFn({ method: "GET" }).handler(async (): Promise<RunReport[]> => {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<Record<string, unknown>>`
    select observed_on::text as day, sources_added, changes, bugfixes, gaps, pipeline_note
    from run_reports
    order by observed_on desc
  `;
  return rows.map((row) => ({
    day: String(row.day).slice(0, 10),
    sources: String(row.sources_added),
    changes: String(row.changes),
    bugfixes: String(row.bugfixes),
    gaps: String(row.gaps),
    pipelineNote: row.pipeline_note ? String(row.pipeline_note) : null,
  }));
});

function nearDay(published: string | null, day: string | null): boolean {
  if (!published || !day) return false;
  const a = Date.parse(`${published}T00:00:00Z`);
  const b = Date.parse(`${day}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return false;
  return Math.abs(a - b) <= 86_400_000;
}

export const getReport = createServerFn({ method: "GET" })
  .validator((input: string | { slug: string; day?: string }) => {
    const slug = typeof input === "string" ? input : input.slug;
    const day = typeof input === "string" ? undefined : input.day;
    if (!/^[a-z0-9-]{1,80}$/.test(slug)) throw new Error("Unknown report");
    if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("Bad day");
    return { slug, day: day ?? null };
  })
  .handler(async ({ data }): Promise<ReportDetail | null> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    let slug = data.slug;
    try {
      for (let hop = 0; hop < 4; hop += 1) {
        const redirected = await sql<{ new_slug: string }>`select new_slug from topic_redirects where old_slug = ${slug} limit 1`;
        const next = redirected[0]?.new_slug;
        if (!next || next === slug || !/^[a-z0-9-]{1,80}$/.test(next)) break;
        slug = next;
      }
    } catch {
      slug = data.slug;
    }
    const rows = await sql<Record<string, unknown>>`
      select r.slug, r.title, r.dek, r.tab_label, r.category, r.icon_key, r.priority, r.evidence,
             r.as_of, r.span, r.series_codes, r.focus_iso, r.focus_year, r.analysis,
             c.label as context_label, c.value_text as context_value,
             c.aligned as context_aligned, c.note as context_note,
             c.focus_iso as context_focus_iso, c.focus_year as context_focus_year,
             c.source_url as context_source, c.observed_on::text as context_day
      from reports r
      left join lateral (
        select *
        from topic_context c
        where c.report_slug = r.slug
          and (${data.day}::text is null or c.observed_on = cast(${data.day} as date))
        order by c.observed_on desc
        limit 1
      ) c on true
      where r.slug = ${slug}
    `;
    const row = rows[0];
    if (!row) return null;
    const observedDay = row.context_day ? String(row.context_day).slice(0, 10) : data.day;
    const links = await sql<Record<string, unknown>>`
      select l.kind, l.title, l.url, l.author, l.account, l.published_on, l.excerpt,
             l.relevance, l.relevance_reason, l.bias_author, l.bias_account, l.bias_post,
             l.bias_rater, l.bias_checked_on, l.og_image, l.favicon_url, l.summary,
             l.link_status, l.post_id, l.engagements, l.posted_at
      from report_links l
      join reports r on r.id = l.report_id
      where r.slug = ${slug}
      order by l.published_on desc nulls last, l.relevance desc, l.title
    `;
    const cited = await sql<{ source_url: string }>`
      select source_url from interest_findings
      where report_slug = ${slug}
        and source_url is not null
        and (${observedDay}::text is null or observed_on = cast(${observedDay} as date))
    `;
    const citedUrls = new Set(cited.map((item) => item.source_url));
    if (row.context_source) citedUrls.add(String(row.context_source));
    const people = await sql<Record<string, unknown>>`
      select p.name, p.role, p.source_title, p.source_url, p.photo_url, p.wiki_url
      from report_people p
      join reports r on r.id = p.report_id
      where r.slug = ${slug}
      order by p.name
    `;
    const findings = await sql<{ summary: string }>`
      select summary from interest_findings
      where report_slug = ${slug}
        and (${observedDay}::text is null or observed_on = cast(${observedDay} as date))
      order by priority desc
      limit 1
    `;
    const analysis = Array.isArray(row.analysis) ? (row.analysis as AnalysisBlock[]) : [];
    const focusIso = row.context_focus_iso
      ? String(row.context_focus_iso)
      : data.day
        ? null
        : row.focus_iso
          ? String(row.focus_iso)
          : null;
    const focusYear =
      row.context_focus_year == null
        ? data.day
          ? null
          : row.focus_year == null
            ? null
            : Number(row.focus_year)
        : Number(row.context_focus_year);
    return {
      ...card(row),
      focusIso,
      focusYear,
      analysis,
      links: links.map((link) => {
        const publishedOn = link.published_on ? String(link.published_on).slice(0, 10) : null;
        const url = String(link.url);
        const kind = String(link.kind);
        return {
          kind,
          title: String(link.title),
          url,
          author: link.author ? String(link.author) : null,
          account: link.account ? String(link.account) : null,
          publishedOn,
          excerpt: link.excerpt ? String(link.excerpt) : null,
          relevance: Number(link.relevance),
          relevanceReason: String(link.relevance_reason),
          biasAuthor: String(link.bias_author),
          biasAccount: String(link.bias_account),
          biasPost: String(link.bias_post),
          biasRater: link.bias_rater ? String(link.bias_rater) : null,
          biasCheckedOn: link.bias_checked_on ? String(link.bias_checked_on).slice(0, 10) : null,
          forDay: kind !== "data" && (citedUrls.has(url) || nearDay(publishedOn, observedDay)),
          ogImage: link.og_image ? String(link.og_image) : null,
          faviconUrl: link.favicon_url ? String(link.favicon_url) : null,
          summary: link.summary ? String(link.summary) : null,
          linkStatus: link.link_status ? String(link.link_status) : null,
          postId: link.post_id ? String(link.post_id) : null,
          engagements: link.engagements == null ? null : Number(link.engagements),
          postedAt: link.posted_at ? String(link.posted_at) : null,
        };
      }),
      people: people.map((person) => ({
        name: String(person.name),
        role: String(person.role),
        sourceTitle: String(person.source_title),
        sourceUrl: String(person.source_url),
        photoUrl: person.photo_url ? String(person.photo_url) : null,
        wikiUrl: person.wiki_url ? String(person.wiki_url) : null,
      })),
      finding: findings[0]?.summary ?? null,
      observedDay,
    };
  });

export type TopicPost = {
  title: string;
  url: string;
  account: string | null;
  excerpt: string | null;
  publishedOn: string | null;
};

export type TopicPlace = {
  day: string;
  iso3: string;
  name: string;
  level: string;
  url: string | null;
  note: string;
};

export type TopicDayPage = {
  day: string;
  slug: string;
  label: string;
  summary: string;
  daysOnRecord: number;
  streak: number;
  labelStreak: number;
  trendNote: string;
  factCheck: string;
  iso3: string | null;
  posts: TopicPost[];
  places: TopicPlace[];
  days: string[];
  historyStart: number | null;
  requests: { country: string; hits: number }[];
};

export type DayPost = {
  slug: string;
  label: string;
  title: string;
  url: string;
  account: string | null;
  excerpt: string | null;
  publishedOn: string | null;
  kind: string;
};

export const listDayPosts = createServerFn({ method: "GET" })
  .validator((day: string | null) => {
    if (day !== null && !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("Bad day");
    return day;
  })
  .handler(async ({ data: requested }): Promise<DayPost[]> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const dayRows = await sql<{ day: string }>`
      select observed_on::text as day from interest_findings group by observed_on order by observed_on
    `;
    const days = dayRows.map((row) => String(row.day).slice(0, 10));
    if (!days.length) return [];
    const day = snapDay(days, requested);
    const rows = await sql<Record<string, unknown>>`
      select distinct on (l.url) r.slug, coalesce(c.label, r.tab_label) as label,
             l.title, l.url, l.account, l.excerpt, l.published_on::text as published_on, l.kind, l.relevance
      from interest_findings f
      join reports r on r.slug = f.report_slug
      join report_links l on l.report_id = r.id
      left join topic_context c on c.report_slug = r.slug and c.observed_on = f.observed_on
      where f.observed_on = cast(${day} as date)
        and l.kind in ('social', 'article')
        and (
          l.published_on between cast(${day} as date) - 1 and cast(${day} as date) + 1
          or l.url = f.source_url
        )
      order by l.url, case when l.kind = 'social' then 0 else 1 end, l.relevance desc
    `;
    return rows
      .map((row) => ({
        slug: String(row.slug),
        label: String(row.label),
        title: String(row.title),
        url: String(row.url),
        account: row.account ? String(row.account) : null,
        excerpt: row.excerpt ? String(row.excerpt) : null,
        publishedOn: row.published_on ? String(row.published_on).slice(0, 10) : null,
        kind: String(row.kind),
        relevance: Number(row.relevance),
      }))
      .sort((a, b) => Number(a.kind !== "social") - Number(b.kind !== "social") || b.relevance - a.relevance)
      .map(({ relevance: _relevance, ...post }) => post);
  });

export const getTopicDay = createServerFn({ method: "GET" })
  .validator((input: { day: string; slug: string }) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.day)) throw new Error("Bad day");
    if (!/^[a-z0-9-]{1,80}$/.test(input.slug)) throw new Error("Unknown report");
    return input;
  })
  .handler(async ({ data }): Promise<TopicDayPage | null> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    let slug = data.slug;
    try {
      for (let hop = 0; hop < 4; hop += 1) {
        const redirected = await sql<{ new_slug: string }>`select new_slug from topic_redirects where old_slug = ${slug} limit 1`;
        const next = redirected[0]?.new_slug;
        if (!next || next === slug || !/^[a-z0-9-]{1,80}$/.test(next)) break;
        slug = next;
      }
    } catch {
      slug = data.slug;
    }
    const rows = await sql<Record<string, unknown>>`
      select t.observed_on::text as day, t.report_slug, t.label, t.days_on_record, t.streak,
             t.label_streak, t.trend_note, t.fact_check, f.summary, c.focus_iso
      from topic_trends t
      join interest_findings f on f.report_slug = t.report_slug and f.observed_on = t.observed_on
      left join topic_context c on c.report_slug = t.report_slug and c.observed_on = t.observed_on
      where t.observed_on = cast(${data.day} as date)
        and t.report_slug = ${slug}
      order by f.priority desc
      limit 1
    `;
    const row = rows[0];
    if (!row) {
      const reports = await sql<{ title: string; dek: string }>`select title, dek from reports where slug = ${slug} limit 1`;
      const report = reports[0];
      if (!report) return null;
      const covered = await sql<{ day: string }>`
        select observed_on::text as day from interest_findings where report_slug = ${slug} order by 1
      `;
      const history = await sql<{ history_start: number | null }>`
        select history_start from dim_topic where slug = ${slug} limit 1
      `.catch(() => [] as { history_start: number | null }[]);
      if (!covered.length && history[0]?.history_start == null) return null;
      return {
        day: data.day,
        slug,
        label: publicTopicTitle(report.title, report.dek, slug, storedTitle(slug)),
        summary: report.dek,
        daysOnRecord: covered.length,
        streak: 0,
        labelStreak: 0,
        trendNote: "",
        factCheck: "",
        iso3: null,
        posts: [],
        places: [],
        days: covered.map((item) => String(item.day).slice(0, 10)),
        historyStart: history[0]?.history_start == null ? null : Number(history[0].history_start),
        requests: [],
      };
    }
    const days = await sql<{ day: string }>`
      select observed_on::text as day from interest_findings where report_slug = ${slug}
      union
      select observed_on::text as day from topic_trends where report_slug = ${slug}
      order by 1
    `;
    const history = await sql<{ history_start: number | null }>`
      select history_start from dim_topic where slug = ${slug} limit 1
    `.catch(() => [] as { history_start: number | null }[]);
    const posts = await sql<Record<string, unknown>>`
      select l.title, l.url, l.account, l.excerpt, l.published_on::text as published_on
      from report_links l
      join reports r on r.id = l.report_id
      where r.slug = ${slug}
        and l.kind in ('social', 'article')
        and (
          l.published_on between cast(${data.day} as date) - 1 and cast(${data.day} as date) + 1
          or l.url in (
            select source_url from interest_findings
            where report_slug = ${slug} and observed_on = cast(${data.day} as date)
          )
        )
      order by case when l.kind = 'social' then 0 else 1 end, l.relevance desc
      limit 6
    `;
    const lead = posts;
    const places = await sql<Record<string, unknown>>`
      select observed_on::text as day, iso3, place_name, place_level, source_url, note
      from place_sources
      where report_slug = ${slug}
      order by iso3, observed_on, place_name
    `;
    const path = `/days/${data.day}/${data.slug}`;
    const requests = await sql<{ country: string; hits: number }>`
      select country, hits from page_days
      where observed_on = current_date and path = ${path}
      order by hits desc
    `;
    return {
      day: String(row.day).slice(0, 10),
      slug: String(row.report_slug),
      label: publicTopicTitle(String(row.label), String(row.summary), String(row.report_slug ?? ""), storedTitle(String(row.report_slug ?? ""))),
      summary: String(row.summary),
      daysOnRecord: Number(row.days_on_record),
      streak: Number(row.streak),
      labelStreak: Number(row.label_streak),
      trendNote: String(row.trend_note),
      factCheck: String(row.fact_check),
      iso3: row.focus_iso ? String(row.focus_iso) : null,
      days: days.map((item) => String(item.day).slice(0, 10)),
      historyStart: history[0]?.history_start == null ? null : Number(history[0].history_start),
      posts: lead.map((post) => ({
        title: String(post.title),
        url: String(post.url),
        account: post.account ? String(post.account) : null,
        excerpt: post.excerpt ? String(post.excerpt) : null,
        publishedOn: post.published_on ? String(post.published_on).slice(0, 10) : null,
      })),
      places: places.map((place) => ({
        day: String(place.day).slice(0, 10),
        iso3: String(place.iso3),
        name: String(place.place_name),
        level: String(place.place_level),
        url: place.source_url ? String(place.source_url) : null,
        note: String(place.note),
      })),
      requests: requests.map((item) => ({
        country: item.country || "not sent",
        hits: Number(item.hits),
      })),
    };
  });


