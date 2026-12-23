import assert from "node:assert/strict";
import { test } from "node:test";
import { parseInterestFile } from "./interest-file.mjs";

test("an interest file keeps one row per topic", () => {
  const parsed = parseInterestFile(
    {
      date: "2026-12-07",
      signals: [
        {
          slug: "Aging-World-Dependency",
          posts: 40,
          engagements: 12000,
          terms: ["fertility"],
          sampleUrls: ["https://x.com/reuters/status/1", "notaurl"],
        },
      ],
    },
    "2026-12-07",
    { today: "2026-12-07" },
  );
  assert.equal(parsed.date, "2026-12-07");
  assert.equal(parsed.signals.length, 1);
  assert.equal(parsed.signals[0].slug, "aging-world-dependency");
  assert.equal(parsed.signals[0].score > 1, true);
  assert.deepEqual(parsed.signals[0].sampleUrls, ["https://x.com/reuters/status/1"]);
  assert.deepEqual(parsed.posts, []);
  assert.throws(() =>
    parseInterestFile(
      {
        date: "2026-12-07",
        posts: [{ slug: "aging-world-dependency", url: "https://x.com/example/status/1" }],
      },
      "2026-12-07",
      { today: "2026-12-07" },
    ),
  );
  assert.throws(() =>
    parseInterestFile(
      {
        date: "2026-12-07",
        signals: [{ slug: "aging-world-dependency", sampleUrls: ["https://www.npr.org/2026/12/08/story"] }],
      },
      "2026-12-07",
      { today: "2026-12-07" },
    ),
  );
});

test("posts carry id, handle, engagement, and time", () => {
  const parsed = parseInterestFile(
    {
      date: "2026-12-03",
      posts: [
        {
          slug: "hormuz-mines",
          url: "https://x.com/reuters/status/99",
          handle: "@reuters",
          engagements: 1200,
          postedAt: "2026-12-03T08:00:00Z",
        },
      ],
    },
    "2026-12-03",
    { today: "2026-12-23" },
  );
  assert.equal(parsed.posts[0].postId, "99");
  assert.equal(parsed.posts[0].handle, "reuters");
  assert.equal(parsed.posts[0].engagements, 1200);
  assert.equal(parsed.posts[0].postedAt, "2026-12-03T08:00:00Z");
});

test("today's interest file rejects a non-X url and an older file drops it", () => {
  const todayFile = {
    date: "2026-12-23",
    signals: [
      {
        slug: "hormuz-mines",
        sampleUrls: ["https://x.com/reuters/status/11", "https://www.reuters.com/world/hormuz"],
      },
    ],
    posts: [{ slug: "hormuz-mines", url: "https://twitter.com/reuters/status/12" }],
  };
  assert.throws(
    () => parseInterestFile(todayFile, "2026-12-23", { today: "2026-12-23" }),
    /non-X url/,
  );
  const older = parseInterestFile(
    {
      date: "2026-12-20",
      signals: [
        {
          slug: "ukraine-war",
          sampleUrls: [
            "https://x.com/reuters/status/21",
            "https://kyivindependent.com/russian-attacks",
            "https://x.com/example/status/1",
          ],
        },
      ],
      posts: [
        { slug: "ukraine-war", url: "https://www.reuters.com/world/ukraine" },
        { slug: "ukraine-war", url: "https://x.com/reuters/status/22" },
      ],
    },
    "2026-12-20",
    { today: "2026-12-23" },
  );
  assert.deepEqual(older.signals[0].sampleUrls, ["https://x.com/reuters/status/21"]);
  assert.equal(older.posts.length, 1);
  assert.equal(older.posts[0].url, "https://x.com/reuters/status/22");
  assert.ok(older.warnings.length >= 3);
});
