import { createServerFn } from "@tanstack/react-start";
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
};

export type TopicDay = {
  day: string | null;
  days: string[];
  reports: ReportCard[];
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
};

export type ReportPerson = {
  name: string;
  role: string;
  sourceTitle: string;
  sourceUrl: string;
};

export type ReportDetail = ReportCard & {
  focusIso: string | null;
  focusYear: number | null;
  analysis: AnalysisBlock[];
  links: ReportLink[];
  people: ReportPerson[];
  finding: string | null;
};

function asArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") return value.replace(/[{}]/g, "").split(",").filter(Boolean);
  return [];
}

function card(row: Record<string, unknown>): ReportCard {
  return {
    slug: String(row.slug),
    title: String(row.title),
    dek: String(row.dek),
    tabLabel: String(row.tab_label),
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
    if (!days.length) return { day: null, days: [], reports: [] };
    const day = snapDay(days, requested);
    const rows = await sql<Record<string, unknown>>`
      select r.slug, r.title, r.dek, coalesce(c.label, f.topic) as tab_label,
             r.category, r.icon_key, f.priority, r.evidence,
             f.observed_on::text as as_of, r.span, r.series_codes,
             c.label as context_label, c.value_text as context_value,
             c.aligned as context_aligned, c.note as context_note,
             f.summary as finding_summary
      from reports r
      join (
        select distinct on (report_slug) report_slug, priority, observed_on, topic, summary
        from interest_findings
        where observed_on = cast(${day} as date)
        order by report_slug, priority desc
      ) f on f.report_slug = r.slug
      left join topic_context c on c.report_slug = r.slug and c.observed_on = f.observed_on
      order by f.priority desc
      limit 10
    `;
    return { day, days, reports: rows.map(card) };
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

export const getReport = createServerFn({ method: "GET" })
  .validator((slug: string) => {
    if (!/^[a-z0-9-]{1,80}$/.test(slug)) throw new Error("Unknown report");
    return slug;
  })
  .handler(async ({ data: slug }): Promise<ReportDetail | null> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<Record<string, unknown>>`
      select r.slug, r.title, r.dek, r.tab_label, r.category, r.icon_key, r.priority, r.evidence,
             r.as_of, r.span, r.series_codes, r.focus_iso, r.focus_year, r.analysis,
             c.label as context_label, c.value_text as context_value,
             c.aligned as context_aligned, c.note as context_note
      from reports r
      left join topic_context c on c.report_slug = r.slug
      where r.slug = ${slug}
      order by c.observed_on desc nulls last
      limit 1
    `;
    const row = rows[0];
    if (!row) return null;
    const links = await sql<Record<string, unknown>>`
      select l.kind, l.title, l.url, l.author, l.account, l.published_on, l.excerpt,
             l.relevance, l.relevance_reason, l.bias_author, l.bias_account, l.bias_post,
             l.bias_rater, l.bias_checked_on
      from report_links l
      join reports r on r.id = l.report_id
      where r.slug = ${slug}
      order by l.relevance desc, l.title
    `;
    const people = await sql<Record<string, unknown>>`
      select p.name, p.role, p.source_title, p.source_url
      from report_people p
      join reports r on r.id = p.report_id
      where r.slug = ${slug}
      order by p.name
    `;
    const findings = await sql<{ summary: string }>`
      select summary from interest_findings
      where report_slug = ${slug}
      order by observed_on desc, priority desc
      limit 1
    `;
    const analysis = Array.isArray(row.analysis) ? (row.analysis as AnalysisBlock[]) : [];
    return {
      ...card(row),
      focusIso: row.focus_iso ? String(row.focus_iso) : null,
      focusYear: row.focus_year == null ? null : Number(row.focus_year),
      analysis,
      links: links
        .map((link) => ({
          kind: String(link.kind),
          title: String(link.title),
          url: String(link.url),
          author: link.author ? String(link.author) : null,
          account: link.account ? String(link.account) : null,
          publishedOn: link.published_on ? String(link.published_on).slice(0, 10) : null,
          excerpt: link.excerpt ? String(link.excerpt) : null,
          relevance: Number(link.relevance),
          relevanceReason: String(link.relevance_reason),
          biasAuthor: String(link.bias_author),
          biasAccount: String(link.bias_account),
          biasPost: String(link.bias_post),
          biasRater: link.bias_rater ? String(link.bias_rater) : null,
          biasCheckedOn: link.bias_checked_on ? String(link.bias_checked_on).slice(0, 10) : null,
        }))
        .filter((link) => link.relevance >= 60),
      people: people.map((person) => ({
        name: String(person.name),
        role: String(person.role),
        sourceTitle: String(person.source_title),
        sourceUrl: String(person.source_url),
      })),
      finding: findings[0]?.summary ?? null,
    };
  });
