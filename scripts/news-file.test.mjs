import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { citationFromWikiLine, parseNewsFile, slugFromSummary } from "./news-file.mjs";

test("a news file keeps a real https article and rejects a guess", () => {
  const parsed = parseNewsFile(
    {
      date: "2026-12-07",
      articles: [
        {
          slug: "aging-world-dependency",
          url: "https://www.brookings.edu/articles/macroeconomic-implications-of-immigration-flows-2025-2028-december-2026-update/",
          title: "US population still projected to shrink in 2026.",
          summary: "Brookings describes the projection.",
          publishedOn: "2026-12-07",
        },
      ],
    },
    "2026-12-07",
  );
  assert.equal(parsed.articles[0].kind, "article");
  const ukraine = parseNewsFile(
    {
      date: "2026-12-13",
      articles: [{ slug: "ukraine-war", url: "https://kyivindependent.com/a", title: "Ukraine war", summary: "Local authorities reported two people killed." }],
    },
    "2026-12-13",
  );
  assert.equal(ukraine.articles[0].title, "Ukraine war");
  assert.throws(() => parseNewsFile({ date: "2026-12-07", articles: [{ slug: "x", url: "http://nope", title: "short" }] }));
});

test("a current-events citation becomes one sourced line", () => {
  const line =
    "***Five people are killed in a flood in Bogor. [https://www.reuters.com/world/asia-pacific/flood-2026-11-01/ (Reuters)]";
  const found = citationFromWikiLine(line);
  assert.equal(found.source, "Reuters");
  assert.match(found.summary, /killed in a flood/);
  assert.equal(citationFromWikiLine("Kimi Antonelli wins the grand prix. [https://www.espn.com/f1/story (ESPN)]"), null);
  const taken = new Set(["flood-bogor"]);
  const slug = slugFromSummary("Five people are killed in a flood in Bogor", taken);
  assert.match(slug, /^[a-z0-9-]{8,80}$/);
  assert.equal(taken.has(slug), false);
});

test("a repeated news article still counts as stored", async () => {
  const source = await readFile(new URL("./daily-pipeline.mjs", import.meta.url), "utf8");
  const store = await readFile(new URL("./store-day-files.mjs", import.meta.url), "utf8");
  assert.match(store, /articles \+= 1/);
  assert.doesNotMatch(store, /articles \+= inserted\.rowCount/);
  assert.match(store, /on conflict \(observed_on, report_slug\) do update set/);
  assert.match(source, /\[news\]/);
  assert.match(source, /\[news\] MISSING/);
});
