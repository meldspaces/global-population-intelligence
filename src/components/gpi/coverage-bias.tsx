import { humanDate } from "@/lib/gpi/public-copy";
import { sentimentScores } from "../../../scripts/lexicon.mjs";
import {
  BIAS_SOURCE_URL,
  LEANINGS,
  RETRIEVED_ON,
  coverageSplit,
  domainFromUrl,
  leaningForDomain,
  shareStep,
} from "../../../scripts/outlet-bias.mjs";
import type { ReportLink } from "@/lib/gpi/reports";

const SEGMENT = {
  Left: "bias-left",
  "Lean left": "bias-lean-left",
  Center: "bias-center",
  "Lean right": "bias-lean-right",
  Right: "bias-right",
  Unrated: "bias-unrated",
} as const;

function line(shares: Record<string, number>) {
  return LEANINGS.filter((leaning) => shares[leaning] > 0)
    .map((leaning) => `${leaning} ${shares[leaning]}%`)
    .join(", ");
}

function Bar({ shares, label }: { shares: Record<string, number>; label: string }) {
  return (
    <div className="bias-bar" aria-label={label}>
      {LEANINGS.map((name) => {
        const leaning = name as keyof typeof SEGMENT;
        return shares[leaning] > 0 ? (
          <span key={leaning} className={`bias-seg ${SEGMENT[leaning]} ${shareStep(shares[leaning])}`} title={`${leaning} ${shares[leaning]}%`} />
        ) : null;
      })}
    </div>
  );
}

export function outletLeaning(url: string) {
  return leaningForDomain(domainFromUrl(url));
}

export function CoverageBias({ links }: { links: ReportLink[] }) {
  const articles = links.filter((link) => link.kind !== "social" && link.kind !== "data" && link.relevance >= 60);
  const split = coverageSplit(
    articles.map((link) => {
      const domain = domainFromUrl(link.url);
      return { domain, leaning: leaningForDomain(domain) };
    }),
  );
  if (!split.stories) {
    return (
      <section className="panel defer-section">
        <h2>Coverage bias</h2>
        <p className="bias-note">No available data</p>
      </section>
    );
  }
  const storyLine = line(split.story);
  const outletLine = line(split.outlet);
  const framing = sentimentScores(articles.map((link) => `${link.title} ${link.excerpt ?? ""} ${link.summary ?? ""}`).join(" ")).filter(
    (row: { emotion: string }) => row.emotion !== "unrated",
  );
  return (
    <section className="panel defer-section">
      <h2>Coverage bias</h2>
      <p className="bias-note">Stories: {storyLine}.</p>
      <Bar shares={split.story} label={`Story leaning. ${storyLine}.`} />
      <p className="bias-note">Outlets: {outletLine}.</p>
      <Bar shares={split.outlet} label={`Outlet leaning. ${outletLine}.`} />
      {framing.length > 0 && (
        <p className="bias-note">
          Framing terms in the stored text: {framing.map((row: { emotion: string; score: number }) => `${row.emotion} ${row.score}%`).join(", ")}. The list is a fixed emotion lexicon, not a political rating.
        </p>
      )}
      <p className="bias-note">
        Rated stories {Math.round((100 - split.unrated) * 10) / 10}%. Unrated {split.unrated}%. {split.outlets} outlets in this count.
      </p>
      <p className="bias-note">
        Leaning is Wikidata political alignment (P1387) and political ideology (P1142), retrieved {humanDate(RETRIEVED_ON)}. One mapped statement is kept. A conflict, a blank, or an unmapped statement stays Unrated. This count does not take a side.{" "}
        <a href={BIAS_SOURCE_URL}>Method</a>.
      </p>
    </section>
  );
}
