// @ts-nocheck
/** Deterministic emotion lexicon. Counts are stored; the word list is the method. */
export const EMOTIONS = {
  fear: ["fear", "crisis", "threat", "panic", "terror", "afraid"],
  anger: ["anger", "outrage", "furious", "attack", "rage"],
  sadness: ["grief", "mourn", "tragedy", "sorrow", "funeral"],
  joy: ["celebrate", "joy", "delight", "cheer"],
  surprise: ["shock", "unexpected", "stun", "sudden"],
  trust: ["trust", "hope", "relief", "confidence"],
  disgust: ["corrupt", "scandal", "abuse", "disgust"],
  anticipation: ["expect", "upcoming", "plan", "await"],
};

export function sentimentScores(text) {
  const tokens = String(text ?? "")
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((token) => token.length > 2);
  const counts = Object.fromEntries(Object.keys(EMOTIONS).map((emotion) => [emotion, 0]));
  for (const token of tokens) {
    for (const [emotion, words] of Object.entries(EMOTIONS)) {
      if (words.includes(token)) counts[emotion] += 1;
    }
  }
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  if (!total) return [{ emotion: "unrated", score: 100 }];
  return Object.entries(counts)
    .filter(([, count]) => count > 0)
    .map(([emotion, count]) => ({ emotion, score: Math.round((1000 * count) / total) / 10 }));
}

const LEFT = new Set(["Left", "Lean left"]);
const RIGHT = new Set(["Right", "Lean right"]);

export function biasShares(marks) {
  const buckets = { left: 0, center: 0, right: 0, unrated: 0 };
  for (const mark of marks) {
    if (!mark?.rater) buckets.unrated += 1;
    else if (LEFT.has(mark.value)) buckets.left += 1;
    else if (RIGHT.has(mark.value)) buckets.right += 1;
    else if (mark.value === "Center") buckets.center += 1;
    else buckets.unrated += 1;
  }
  const total = Object.values(buckets).reduce((sum, count) => sum + count, 0) || 1;
  const share = (count) => Math.round((1000 * count) / total) / 10;
  return {
    left: share(buckets.left),
    center: share(buckets.center),
    right: share(buckets.right),
    unrated: share(buckets.unrated),
    rated: buckets.left + buckets.center + buckets.right,
  };
}
