import assert from "node:assert/strict";
import test from "node:test";
import { headlineWordsAllowed, titleFromHeadline } from "./headline-title.mjs";
import { titleProblems } from "./title-quality.mjs";

test("a stored headline becomes a short name without invented words", () => {
  const title = titleFromHeadline(
    "A bus veers off a mountain road in Bhimphedi, Nepal, killing ten people and wounding five more.",
    "bhimphedi-deaths",
  );
  assert.equal(titleProblems(title).length, 0, title);
  assert.ok(headlineWordsAllowed(title, "A bus veers off a mountain road in Bhimphedi, Nepal, killing ten people and wounding five more.", "bhimphedi-deaths"));
  assert.match(title, /Bhimphedi|Nepal/i);
});

test("a multi-country Christmas headline does not rename Gaza as Ukraine", () => {
  const title = titleFromHeadline(
    "Pope Leo calls for compassion for those suffering in Ukraine, Gaza and Sudan",
    "gaza-conflict",
  );
  assert.notEqual(title, "Ukraine war");
});
