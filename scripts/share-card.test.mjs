import assert from "node:assert/strict";
import test from "node:test";
import { PNG } from "pngjs";
import { renderOgPng } from "./og-image.mjs";
import { shareHead } from "./share-meta.mjs";

test("a share card is a real PNG of the series", () => {
  const png = renderOgPng({
    title: "Ukraine war",
    description: "Conflict deaths for Ukraine. Source: UCDP.",
    dateLabel: "11 December 2026",
    lines: [
      {
        name: "Ukraine Conflict",
        points: [
          { year: 2014, value: 1200 },
          { year: 2018, value: 800 },
          { year: 2022, value: 9000 },
          { year: 2024, value: 2400 },
        ],
      },
      {
        name: "Ukraine Fertility",
        points: [
          { year: 2014, value: 1.5 },
          { year: 2018, value: 1.4 },
          { year: 2022, value: 1.2 },
          { year: 2024, value: 1.1 },
        ],
      },
      {
        name: "Ukraine Population",
        points: [
          { year: 2014, value: 45 },
          { year: 2018, value: 44 },
          { year: 2022, value: 41 },
          { year: 2024, value: 38 },
        ],
      },
      {
        name: "Ukraine Urban",
        points: [
          { year: 2014, value: 69 },
          { year: 2018, value: 69.4 },
          { year: 2022, value: 70 },
          { year: 2024, value: 70.1 },
        ],
      },
      {
        name: "Ukraine GDP",
        points: [
          { year: 2014, value: 8000 },
          { year: 2018, value: 9000 },
          { year: 2022, value: 8500 },
          { year: 2024, value: 9200 },
        ],
      },
    ],
  });
  assert.equal(png[0], 0x89);
  assert.equal(png[1], 0x50);
  assert.equal(png[2], 0x4e);
  assert.equal(png[3], 0x47);
  const image = PNG.sync.read(png);
  assert.equal(image.width, 1200);
  assert.equal(image.height, 630);
  let ink = 0;
  let copper = 0;
  for (let i = 0; i < image.data.length; i += 16) {
    if (image.data[i] < 40 && image.data[i + 1] < 40) ink += 1;
    if (image.data[i] > 150 && image.data[i + 1] < 120 && image.data[i + 2] < 80) copper += 1;
  }
  assert.ok(ink > 200, "title and lines are dark enough to read");
  assert.ok(copper > 20, "the date and mark use the copper ink");
});

test("share tags name the topic, the image, and a written date", () => {
  const head = shareHead(
    {
      topic: "ukraine-war",
      country: "UKR",
      date: "2026-12-11",
      series: "conflict_deaths",
      compare: "fertility_rate,net_migration",
    },
    {
      label: "Ukraine war",
      summary: "The war continued on 2026-12-11. Source: example.com.",
      seriesLabel: "Conflict, Fertility, Migration",
    },
  );
  const card = head.meta.find((item) => item.name === "twitter:card");
  const image = head.meta.find((item) => item.property === "og:image");
  const description = head.meta.find((item) => item.property === "og:description");
  assert.equal(card.content, "summary_large_image");
  assert.match(image.content, /\/api\/og\?/);
  assert.match(image.content, /topic=ukraine-war/);
  assert.match(head.title, /Ukraine war/);
  assert.match(head.title, /11 December 2026/);
  assert.equal(description.content.includes("2026-12-11"), false);
  assert.match(description.content, /11 December 2026/);
});
