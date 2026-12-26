#!/usr/bin/env node
/**
 * Idempotent ingest of news, interest, and briefs from the data branch.
 * The web start runs this in the background so a data commit that lands after
 * the 12:00 UTC cron still reaches PostGIS on the next deploy.
 * Does not delete a row. A failure is logged and does not stop the server.
 */
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { pullDataBranch } from "./fetch-data-branch.mjs";
import { parseNewsFile } from "./news-file.mjs";
import { parseInterestFile } from "./interest-file.mjs";
import { parseBriefFile } from "./brief-file.mjs";
import { storeAssistantBriefs } from "./write-briefs.mjs";
import { storeParsedInterest, storeParsedNews } from "./store-day-files.mjs";
import { applyStoredTitles } from "./topic-names.mjs";
import { slugMismatches } from "./slug-align.mjs";
import { newYorkDay } from "./daily-plan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.log("[ingest] DATABASE_URL not set — skipping.");
  process.exit(0);
}

const client = new pg.Client({ connectionString: databaseUrl });
try {
  await client.connect();
  const remote = await pullDataBranch();
  const newsByDay = new Map();
  let news = 0;
  for (const file of remote.news ?? []) {
    try {
      const parsed = parseNewsFile(file.text, file.name.replace(/\.json$/, ""));
      const saved = await storeParsedNews(client, parsed);
      news += saved.articles;
      newsByDay.set(parsed.date, parsed.articles.map((article) => article.slug));
      console.log(`[ingest] news ${parsed.date} stored=${saved.articles} skipped=${saved.skipped}`);
    } catch (error) {
      console.error(`[ingest] news ${file.name} ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  let posts = 0;
  const mismatches = [];
  for (const file of remote.interest ?? []) {
    const parsed = parseInterestFile(file.text, file.name.replace(/\.json$/, ""), { today: newYorkDay() });
    for (const warning of parsed.warnings ?? []) console.log(`[ingest] ${parsed.date} ${warning}`);
    const saved = await storeParsedInterest(client, parsed);
    posts += saved.posts;
    mismatches.push(
      ...slugMismatches({
        day: parsed.date,
        newsSlugs: newsByDay.get(parsed.date) ?? [],
        interestSlugs: [...parsed.signals.map((row) => row.slug), ...parsed.posts.map((row) => row.slug)],
        briefSlugs: [],
      }),
    );
  }
  for (const file of remote.briefs ?? []) {
    const parsed = parseBriefFile(file.text, file.name.replace(/\.json$/, ""));
    await storeAssistantBriefs(client, parsed);
    mismatches.push(
      ...slugMismatches({
        day: parsed.date,
        newsSlugs: newsByDay.get(parsed.date) ?? [],
        interestSlugs: [],
        briefSlugs: (parsed.topics ?? []).map((topic) => topic.slug),
      }),
    );
  }
  const named = await applyStoredTitles(client);
  console.log(`[ingest] news=${news} posts=${posts} renamed=${named} slug-mismatches=${mismatches.length}`);
  for (const row of mismatches.slice(0, 20)) {
    console.log(`[slug] ${row.day} ${row.kind} ${row.slug}`);
  }
} catch (error) {
  console.error(`[ingest] ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 0;
} finally {
  await client.end().catch(() => undefined);
}

await new Promise((resolve) => {
  const child = spawn(process.execPath, [join(root, "scripts/generate-keys.mjs")], { stdio: "inherit" });
  child.on("exit", () => resolve());
});
