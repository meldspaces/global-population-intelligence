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
    ),
  );
  assert.throws(() =>
    parseInterestFile(
      {
        date: "2026-12-07",
        signals: [{ slug: "aging-world-dependency", sampleUrls: ["https://www.npr.org/2026/12/08/story"] }],
      },
      "2026-12-07",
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
  );
  assert.equal(parsed.posts[0].postId, "99");
  assert.equal(parsed.posts[0].handle, "reuters");
  assert.equal(parsed.posts[0].engagements, 1200);
  assert.equal(parsed.posts[0].postedAt, "2026-12-03T08:00:00Z");
});
