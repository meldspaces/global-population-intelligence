#!/usr/bin/env node
/**
 * Idempotent daily warehouse pass.
 *
 * Topic selection reads findings already stored for the America/New_York day.
 * It does not search the news and it does not invent a number.
 * Then: migrate, copy missing snapshots, validate, refresh rollups, write the run note.
 *
 * Safe to run twice. A second run inserts nothing that is already stored and
 * refreshes pipeline_note without replacing the research narrative.
 *
 *   npm run gpi:daily
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { parseInterestFile } from "./interest-file.mjs";
import { parseNewsFile } from "./news-file.mjs";
import { pullDataBranch } from "./fetch-data-branch.mjs";
import { matchTopic } from "./topic-match.mjs";
import {
  buildRunReport,
  newYorkDay,
  parseIntegrity,
  parseMaintain,
  parseCoverage,
  parseBackfill,
  parseKeys,
  selectTopics,
  suggestImprovements,
  topicSpread,
} from "./daily-plan.mjs";
import { markInterest, storeAssistantBriefs, writeDayCopy } from "./write-briefs.mjs";
import { parseBriefFile } from "./brief-file.mjs";
import { assignRanks, rankScore } from "./rank-formula.mjs";
import { applyTopicCleanup } from "./apply-topic-cleanup.mjs";
import { continuingFor, ensureContinuingTopics, refreshTopicSpan } from "./continuing-topics.mjs";
import { applyStoredTitles } from "./topic-names.mjs";
import { applyTopicPlaces } from "./topic-places.mjs";
import { flagTitles } from "./title-quality.mjs";
import { isVagueTitle, shortTitle, wordCount } from "./short-title.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function runNode(script) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [join(root, script)], {
      cwd: root,
      env: process.env,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      const text = String(chunk);
      stdout += text;
      process.stdout.write(text);
    });
    child.stderr.on("data", (chunk) => {
      const text = String(chunk);
      stderr += text;
      process.stderr.write(text);
    });
    child.on("close", (code) => resolve({ code: code ?? 1, stdout, stderr }));
  });
}

function requestedDay() {
  const flag = process.argv.indexOf("--date");
  const value = flag >= 0 ? process.argv[flag + 1] : process.env.GPI_DAY;
  return /^\d{4}-\d{2}-\d{2}$/.test(value ?? "") ? value : newYorkDay();
}

const day = requestedDay();
const backfill = process.argv.includes("--backfill");
const steps = [];
let failed = false;

async function step(name, script) {
  const result = await runNode(script);
  steps.push({ name, code: result.code });
  if (result.code !== 0) failed = true;
  return result;
}

const migrate = await step("migrate", "scripts/migrate.mjs");
let maintain = { code: 0, stdout: "", stderr: "" };
let integrity = { code: 0, stdout: "", stderr: "" };
if (migrate.code === 0) {
  maintain = await step("maintain", "scripts/server-maintain.mjs");
  integrity = await step("integrity", "scripts/warehouse-integrity.mjs");
  if (!backfill) await step("observations", "scripts/load-observations.mjs");
  await step("outlets", "scripts/load-outlets.mjs");
  await step("derive", "scripts/derive-context.mjs");
  if (!backfill) await step("links", "scripts/enrich-links.mjs");
}
const coverageRun = await step("coverage", "scripts/coverage-audit.mjs");
const backfillRun = await step("backfill", "scripts/backfill-published.mjs");

const fileCheck = parseIntegrity(`${integrity.stdout}\n${integrity.stderr}`);
const coverage = parseCoverage(`${coverageRun.stdout}\n${coverageRun.stderr}`);
const sourceBackfill = parseBackfill(`${backfillRun.stdout}\n${backfillRun.stderr}`);
const maintainAdded = parseMaintain(`${maintain.stdout}\n${maintain.stderr}`);
const validationFailures = [...fileCheck.conflicts];
if (fileCheck.corrupt > 0 && validationFailures.length === 0) {
  validationFailures.push(`Warehouse file corrupt count ${fileCheck.corrupt}.`);
}
for (const item of steps) {
  if (item.code !== 0) validationFailures.push(`${item.name} exited ${item.code}.`);
}

let selection = selectTopics([]);
let missingFocus = 0;
let unaligned = 0;
let gaps = [];
let titleFlags = [];
let reportInterest = { stored: 0, unmatched: [] };
let briefs = null;
let duplicates = { topicDays: null, slugs: null };
let reportKeys = null;
const database = Boolean(process.env.DATABASE_URL);

if (database && migrate.code === 0) {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    const remote = await pullDataBranch().catch((error) => {
      validationFailures.push(`Data branch was not read: ${error instanceof Error ? error.message : String(error)}`);
      return { interest: [], briefs: [] };
    });
    let remotePosts = 0;
    const ingestedDays = new Set();
    let newsArticles = 0;
    for (const file of remote.news ?? []) {
      const parsed = parseNewsFile(file.text, file.name.replace(/\.json$/, ""));
      const saved = await storeParsedNews(client, parsed);
      newsArticles += saved.articles;
      console.log(`[news] ${parsed.date} file=${file.name} parsed=${parsed.articles.length} stored=${saved.articles} skipped=${saved.skipped}`);
      if (saved.articles) ingestedDays.add(parsed.date);
    }
    const newsDays = new Set((remote.news ?? []).map((file) => file.name.replace(/\.json$/, "")));
    if (!newsDays.has(day)) {
      console.error(`[news] MISSING data/news/${day}.json`);
      validationFailures.push(`No data/news/${day}.json on the data branch. Today's rail has no press file.`);
      failed = true;
    }
    try {
      const cleanup = JSON.parse(await readFile(join(root, "data", "topic-cleanup.json"), "utf8"));
      const applied = await applyTopicCleanup(client, cleanup);
      console.log(`[topics] redirects ${applied.redirects} demoted ${applied.demoted} removed ${applied.removed}`);
    } catch (error) {
      console.log(`[topics] cleanup skipped: ${error instanceof Error ? error.message : String(error)}`);
    }
    try {
      const more = await ensureContinuingTopics(client);
      const merged = await applyTopicCleanup(client, { redirects: more, demote: [], remove: [] });
      await refreshTopicSpan(client);
      console.log(`[topics] continuing redirects ${merged.redirects}`);
    } catch (error) {
      console.log(`[topics] continuing skipped: ${error instanceof Error ? error.message : String(error)}`);
    }
    try {
      const titled = await shortenStoredTitles(client);
      console.log(`[topics] short titles ${titled}`);
      const named = await applyStoredTitles(client);
      const placed = await applyTopicPlaces(client);
      const titledRows = await client.query(
        `select slug, title from reports where coalesce(span, 'regular') not in ('redirect')`,
      );
      titleFlags = flagTitles(titledRows.rows);
      console.log(`[titles] renamed ${named} focus ${placed} vague ${titleFlags.length}`);
    } catch (error) {
      console.log(`[topics] titles skipped: ${error instanceof Error ? error.message : String(error)}`);
    }
    for (const file of remote.interest) {
      const parsed = parseInterestFile(file.text, file.name.replace(/\.json$/, ""));
      const saved = await storeParsedInterest(client, parsed);
      remotePosts += saved.posts;
      if (saved.stored || saved.posts) {
        ingestedDays.add(parsed.date);
        await markInterest(client, parsed.date, true);
      }
    }
    for (const file of remote.briefs) {
      const parsed = parseBriefFile(file.text, file.name.replace(/\.json$/, ""));
      await storeAssistantBriefs(client, parsed);
    }
    for (const file of remote.cycles ?? []) {
      const parsed = JSON.parse(file.text);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(parsed?.date ?? "")) continue;
      await client.query(
        `insert into run_reports (observed_on, sources_added, changes, bugfixes, gaps, ui_adjustments, cycle_report)
         values ($1::date, $2, $3, $4, '', $5, $6::jsonb)
         on conflict (observed_on) do update set
           ui_adjustments = excluded.ui_adjustments,
           cycle_report = excluded.cycle_report`,
        [
          parsed.date,
          (parsed.sources ?? []).join(" "),
          (parsed.dbChanges ?? []).join(" "),
          (parsed.bugfixes ?? []).join(" "),
          (parsed.uiAdjustments ?? []).join(" "),
          JSON.stringify({
            dbChanges: parsed.dbChanges ?? [],
            bugfixes: parsed.bugfixes ?? [],
            uiAdjustments: parsed.uiAdjustments ?? [],
            sources: parsed.sources ?? [],
            refreshed: parsed.refreshed ?? [],
          }),
        ],
      );
    }
    const interest = await loadInterest(client, day);
    reportInterest = { ...interest, remoteFiles: remote.interest.length, remotePosts, newsArticles, days: [...ingestedDays].sort() };
    ingestedDays.add(day);
    const briefDays = [];
    for (const date of [...ingestedDays].sort()) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
      const ranked = await rerankDay(client, date);
      const copy = await writeDayCopy(client, date, root);
      briefDays.push({ date, ranked, topics: copy.topics, day: copy.day });
    }
    briefs = { days: briefDays };
    await markInterest(client, day, interest.stored > 0 || ingestedDays.has(day));
    await storeFindingSpread(client);
    const findings = await client.query(
      `select f.report_slug as slug,
              coalesce(i.score, f.priority) as priority,
              f.topic,
              f.channel,
              f.region,
              f.theme,
              r.focus_iso as "focusIso",
              r.category
       from interest_findings f
       join reports r on r.slug = f.report_slug
       left join topic_interest i
         on i.report_slug = f.report_slug and i.observed_on = f.observed_on
       where f.observed_on = $1::date
         and f.report_slug is not null`,
      [day],
    );
    selection = selectTopics(findings.rows);
    await applyTopicSpread(client, day, selection);
    const focus = await client.query(
      `select count(*)::int as n
       from topic_context
       where observed_on = $1::date and focus_iso is null`,
      [day],
    );
    const context = await client.query(
      `select count(*)::int as n
       from topic_context
       where observed_on = $1::date and aligned = false`,
      [day],
    );
    const openGaps = await client.query(
      `select distinct series_code || ' ' || iso3 as label
       from series_gaps
       where status = 'empty'
       order by 1
       limit 12`,
    );
    missingFocus = focus.rows[0]?.n ?? 0;
    unaligned = context.rows[0]?.n ?? 0;
    gaps = openGaps.rows.map((row) => row.label);
    const dupes = await client.query(
      `select
         (select count(*)::int from (
           select 1 from interest_findings
           where report_slug is not null
           group by observed_on, report_slug
           having count(*) > 1
         ) topic_days) as topic_days,
         (select count(*)::int from (
           select 1 from reports group by slug having count(*) > 1
         ) slugs) as slugs`,
    );
    duplicates = { topicDays: dupes.rows[0]?.topic_days ?? 0, slugs: dupes.rows[0]?.slugs ?? 0 };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[daily] warehouse ${message}`);
    validationFailures.push(`Warehouse read failed: ${message}`);
    failed = true;
  } finally {
    await client.end().catch(() => undefined);
  }
  const keyRun = await step("keys", "scripts/generate-keys.mjs");
  reportKeys = parseKeys(`${keyRun.stdout}\n${keyRun.stderr}`);
}

const suggestions = suggestImprovements({
  corrupt: fileCheck.corrupt,
  conflicts: fileCheck.conflicts,
  shortfall: database ? selection.shortfall : 0,
  missingFocus: database ? missingFocus : 0,
  unaligned: database ? unaligned : 0,
  gaps: database ? gaps : [],
});
if (!database) {
  suggestions.unshift("DATABASE_URL is unset. The pass checked the shipped file and wrote nothing.");
}
if (coverage?.interest?.decemberMissing?.length) {
  suggestions.unshift(
    `December interest files still missing: ${coverage.interest.decemberMissing.join(", ")}. Do not invent a day's topics.`,
  );
}
if (sourceBackfill?.ahead?.length) {
  const cells = sourceBackfill.ahead.reduce((sum, row) => sum + row.cells, 0);
  suggestions.unshift(
    `Published files have ${cells} country-years that are not in the snapshot. The database insert count is ${sourceBackfill.inserted}. Do not interpolate the rest.`,
  );
}
if (coverage?.annual?.series) {
  const open = coverage.annual.series
    .filter((row) => row.latestYear && row.latestYear < 2026)
    .map((row) => `${row.code} through ${row.latestYear}`);
  if (open.length) {
    suggestions.unshift(
      `Annual series stop before 2026 where the publisher has not released a later year: ${open.join("; ")}. No cell was interpolated.`,
    );
  }
}
if (titleFlags.length) {
  const sample = titleFlags
    .slice(0, 30)
    .map((row) => `${row.slug} (${row.problems.join(", ")})`)
    .join("; ");
  suggestions.unshift(
    `Vague titles still stored: ${titleFlags.length}. ${sample}. Rename each from its stored headline. Do not invent a name.`,
  );
}
if (reportInterest.unmatched.length) {
  suggestions.unshift(
    `Match these interest signals to an existing slug before creating a topic: ${reportInterest.unmatched.join(", ")}.`,
  );
}

const report = buildRunReport({
  day,
  selection,
  maintainAdded,
  snapshots: fileCheck.snapshots,
  validationFailures,
  suggestions,
  database,
});

if (database && migrate.code === 0 && !validationFailures.some((line) => line.startsWith("Warehouse read failed"))) {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    await client.query(
      `insert into run_reports (observed_on, sources_added, changes, bugfixes, gaps, pipeline_note, cycle_report)
       values ($1::date, $2, $3, $4, $5, $6, $7::jsonb)
       on conflict (observed_on) do update set
         pipeline_note = excluded.pipeline_note,
         sources_added = excluded.sources_added,
         changes = excluded.changes,
         bugfixes = excluded.bugfixes,
         gaps = excluded.gaps,
         cycle_report = excluded.cycle_report`,
      [day, report.sources, report.changes, report.bugfixes, report.gaps, report.pipelineNote, JSON.stringify(report.cycle)],
    );
    report.stored = true;
  } catch (error) {
    report.stored = false;
    validationFailures.push(
      `Run report was not stored: ${error instanceof Error ? error.message : String(error)}`,
    );
    failed = true;
    report.bugfixes = validationFailures.join(" ");
    report.ok = false;
  } finally {
    await client.end().catch(() => undefined);
  }
} else {
  report.stored = false;
}

report.interest = reportInterest;
report.briefs = briefs;
report.duplicates = duplicates;
report.keys = reportKeys;
report.backfill = sourceBackfill
  ? { inserted: sourceBackfill.inserted, ahead: sourceBackfill.ahead, unfilled: sourceBackfill.unfilled, errors: sourceBackfill.errors }
  : null;
report.coverage = coverage
  ? {
      invalid: coverage.invalid,
      interestDays: coverage.interest?.covered,
      interestMissing: coverage.interest?.missingCount,
      decemberInterest: `${coverage.interest?.decemberCovered}/${coverage.interest?.decemberDays}`,
      series: (coverage.annual?.series ?? []).map((row) => ({
        code: row.code,
        yearsCovered: row.yearsCovered,
        latestYear: row.latestYear,
        invalid: row.invalid,
        historicalBeforeModern: row.historicalBeforeModern,
      })),
    }
  : null;
report.steps = steps;
report.ok = !failed && fileCheck.corrupt === 0;

const reportDir = process.env.GPI_DAILY_REPORT_DIR;
if (reportDir) {
  await mkdir(reportDir, { recursive: true });
  await writeFile(join(reportDir, `${day}.json`), `${JSON.stringify(report, null, 2)}\n`);
}

console.log(`[daily] ok=${report.ok} day=${day} stored=${report.stored} news=${report.interest?.newsArticles ?? 0}`);
console.log("--- end daily report ---");

process.exit(report.ok ? 0 : 1);

function interestFile(day) {
  const flag = process.argv.indexOf("--interest");
  if (flag >= 0 && process.argv[flag + 1]) return process.argv[flag + 1];
  if (process.env.GPI_INTEREST_FILE) return process.env.GPI_INTEREST_FILE;
  const guessed = join(root, "data", "interest", `${day}.json`);
  return existsSync(guessed) ? guessed : null;
}

async function applyTopicSpread(client, day, selection) {
  const selected = selection?.selected ?? [];
  for (let index = 0; index < selected.length; index += 1) {
    await client.query(
      `update interest_findings set priority = $3 where observed_on = $1::date and report_slug = $2`,
      [day, selected[index].slug, 100 - index],
    );
  }
  for (const row of selection?.rest ?? []) {
    await client.query(
      `update interest_findings set priority = least(priority, 12) where observed_on = $1::date and report_slug = $2`,
      [day, row.slug],
    );
  }
}

async function rerankDay(client, day) {
  const rows = await client.query(
    `select i.report_slug as slug,
            coalesce(i.score, 0) as interest,
            (select count(*)::int
             from report_links l
             join reports r on r.id = l.report_id
             where r.slug = i.report_slug
               and l.relevance >= 60
               and coalesce(l.link_status, 'live') <> 'dead') as coverage
     from topic_interest i
     where i.observed_on = $1::date`,
    [day],
  );
  const ranked = assignRanks(
    rows.rows.map((row) => ({
      slug: row.slug,
      interest: Number(row.interest) || 0,
      coverageCount: Number(row.coverage) || 0,
      rankScore: rankScore({
        interest: Number(row.interest) || 0,
        coverageCount: Number(row.coverage) || 0,
        daysSince: 0,
      }),
    })),
  );
  for (const row of ranked) {
    await client.query(
      `update topic_interest
       set rank_score = $3, rank_index = $4, coverage_count = $5, recency = 100
       where observed_on = $1::date and report_slug = $2`,
      [day, row.slug, row.rankScore, row.rankIndex, row.coverageCount],
    );
  }
  return ranked.length;
}

async function loadInterest(client, day) {
  const path = interestFile(day);
  if (!path) return { stored: 0, unmatched: [], posts: 0, file: null };
  const parsed = parseInterestFile(await readFile(path, "utf8"), day);
  const saved = await storeParsedInterest(client, parsed);
  return { ...saved, file: path };
}

async function shortenStoredTitles(client) {
  const rows = await client.query(`select slug, title, dek from reports where coalesce(span, 'regular') <> 'redirect'`);
  let updated = 0;
  for (const row of rows.rows) {
    const canonical = continuingFor(String(row.slug ?? "").replace(/-/g, " "));
    const next = canonical ? canonical.title : shortTitle(row.title, row.dek ?? "");
    if (canonical) {
      if (next !== row.title) {
        await client.query(`update reports set title = $2, tab_label = $2 where slug = $1`, [row.slug, next]);
        updated += 1;
      }
      continue;
    }
    if (!next || isVagueTitle(next)) {
      await client.query(
        `update reports set span = 'minor', priority = 8 where slug = $1 and coalesce(span, 'regular') <> 'redirect'`,
        [row.slug],
      );
      updated += 1;
      continue;
    }
    if (next === row.title) continue;
    const dek = wordCount(row.title) > 5 ? row.title : row.dek;
    await client.query(`update reports set title = $2, tab_label = $2, dek = $3 where slug = $1`, [row.slug, next, dek]);
    updated += 1;
  }
  return updated;
}

async function storeParsedNews(client, parsed) {
  const catalog = await client.query(`select slug, normalized_key as "normalizedKey" from reports`);
  const known = new Set(catalog.rows.map((row) => row.slug));
  let articles = 0;
  let skipped = 0;
  for (const article of parsed.articles) {
    const match = matchTopic(
      { slug: article.slug, name: article.title, summary: article.summary },
      catalog.rows,
    );
    const slug = match.slug || article.slug;
    if (!known.has(slug)) {
      if (!article.create && !match.matched) {
        skipped += 1;
        continue;
      }
      await client.query(
        `insert into reports
           (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, series_codes, analysis, span)
         values ($1, $2, $3, $4, 'other', 'globe', 70, 60, $5::date, '{}', '[]'::jsonb, 'regular')
         on conflict (slug) do nothing`,
        [slug, article.title, article.summary, article.title.slice(0, 48), parsed.date],
      );
      known.add(slug);
      catalog.rows.push({ slug, normalizedKey: slug });
    }
    const topicLabel = shortTitle(article.title, article.summary) || article.title.slice(0, 80);
    await client.query(
      `insert into interest_findings
         (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
       values ($1::date, $2, 'other', $3, $4, $5, $6, $4, 'shipped', 'press')
       on conflict (observed_on, report_slug) do update set
         topic = excluded.topic,
         summary = excluded.summary,
         source_url = excluded.source_url,
         priority = excluded.priority,
         pipeline_status = 'shipped',
         channel = 'press'`,
      [parsed.date, topicLabel, article.summary, slug, article.priority ?? 70, article.url],
    );
    await client.query(
      `update interest_findings set priority = $3
       where observed_on = $1::date and report_slug = $2`,
      [parsed.date, slug, article.priority ?? 70],
    );
    if (!match.matched) {
      await client.query(
        `update reports set span = $2, priority = $3, title = case when span = 'minor' then title else $4 end
         where slug = $1`,
        [slug, article.headline === false ? "minor" : "regular", article.priority ?? 70, article.title],
      );
    }
    await client.query(
      `insert into report_links
         (report_id, kind, title, url, published_on, excerpt, summary, relevance, relevance_reason)
       select r.id, $2, $3, $4, $5::date, $6, $6, 80, 'Published source already cited for this topic.'
       from reports r
       where r.slug = $1
       on conflict (report_id, url) do update set
         title = excluded.title,
         excerpt = excluded.excerpt,
         summary = excluded.summary,
         published_on = excluded.published_on`,
      [slug, article.kind, article.title, article.url, article.publishedOn, article.summary],
    );
    articles += 1;
  }
  return { articles, skipped };
}

async function storeFindingSpread(client) {
  const rows = await client.query(
    `select f.observed_on::text as day, f.report_slug as slug, f.topic, f.category, r.focus_iso as "focusIso"
     from interest_findings f
     left join reports r on r.slug = f.report_slug
     where f.report_slug is not null`,
  );
  if (!rows.rows.length) return 0;
  const days = [];
  const slugs = [];
  const regions = [];
  const themes = [];
  for (const row of rows.rows) {
    const spread = topicSpread(row);
    days.push(row.day);
    slugs.push(row.slug);
    regions.push(spread.region);
    themes.push(spread.theme);
  }
  const updated = await client.query(
    `update interest_findings as f
     set region = pair.region, theme = pair.theme
     from unnest($1::date[], $2::text[], $3::text[], $4::text[]) as pair(day, slug, region, theme)
     where f.observed_on = pair.day and f.report_slug = pair.slug`,
    [days, slugs, regions, themes],
  );
  console.log(`[spread] findings ${updated.rowCount ?? rows.rows.length}`);
  return updated.rowCount ?? 0;
}

async function storeParsedInterest(client, parsed) {
  const catalog = await client.query(`select slug, normalized_key as "normalizedKey" from reports`);
  const unmatched = [];
  let stored = 0;
  for (const signal of parsed.signals) {
    const match = matchTopic({ slug: signal.slug, name: signal.name }, catalog.rows);
    if (!match.matched || !match.slug) {
      unmatched.push(signal.name || signal.slug || "unnamed");
      continue;
    }
    await client.query(
      `insert into topic_interest
         (observed_on, report_slug, score, posts, engagements, terms, sample_urls)
       values ($1::date, $2, $3, $4, $5, $6::text[], $7::text[])
       on conflict (observed_on, report_slug) do update set
         score = excluded.score,
         posts = excluded.posts,
         engagements = excluded.engagements,
         terms = excluded.terms,
         sample_urls = excluded.sample_urls`,
      [
        parsed.date,
        match.slug,
        signal.score,
        signal.posts,
        signal.engagements,
        signal.terms,
        signal.sampleUrls,
      ],
    );
    stored += 1;
  }
  let posts = 0;
  for (const post of parsed.posts ?? []) {
    const match = matchTopic({ slug: post.slug, name: post.name }, catalog.rows);
    if (!match.matched || !match.slug) {
      unmatched.push(post.name || post.slug || post.url);
      continue;
    }
    const published = post.postedAt ? String(post.postedAt).slice(0, 10) : parsed.date;
    await client.query(
      `insert into report_links
         (report_id, kind, title, url, account, published_on, excerpt, relevance, relevance_reason, post_id, engagements, posted_at)
       select r.id, 'social', $2, $3, $4, $5::date, $6, 80, 'Stored from the interest file.', $7, $8, $9::timestamptz
       from reports r
       where r.slug = $1
       on conflict (report_id, url) do update set
         account = excluded.account,
         post_id = excluded.post_id,
         engagements = excluded.engagements,
         posted_at = excluded.posted_at,
         title = excluded.title`,
      [
        match.slug,
        post.title,
        post.url,
        post.handle || null,
        published,
        post.handle ? `@${post.handle}` : null,
        post.postId,
        post.engagements,
        post.postedAt,
      ],
    );
    posts += 1;
  }
  return { stored, unmatched, posts };
}
