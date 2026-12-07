import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import iso2 from "@/lib/gpi/iso2.json";
import { countryByCode } from "@/lib/gpi/model";
import type { TopicDeckCard } from "@/lib/gpi/reports";
import { pageHref, type PageSearch } from "@/lib/gpi/url-state";

const ISO3 = new Map(Object.entries(iso2 as Record<string, string>).map(([alpha2, alpha3]) => [alpha3, alpha2]));

function flag(iso3: string): string {
  const alpha2 = ISO3.get(iso3);
  if (!alpha2) return iso3;
  return [...alpha2.toUpperCase()].map((char) => String.fromCodePoint(127397 + char.charCodeAt(0))).join("");
}

function intensity(score: number): string {
  const t = Math.min(1, Math.max(0, score / 100));
  const mix = (from: number, to: number) => Math.round(from + (to - from) * t);
  return `rgb(${mix(120, 140)}, ${mix(72, 42)}, ${mix(36, 18)})`;
}

export function TopicDeck({
  cards,
  search,
  countries,
  onSearch,
}: {
  cards: TopicDeckCard[];
  search: PageSearch;
  countries: { iso3: string; name: string }[];
  onSearch: (next: PageSearch) => void;
}) {
  const [scroll, setScroll] = useState(0);
  const selected = new Set((search.country ?? "").split(",").filter(Boolean));
  const query = (search.q ?? "").toLowerCase();
  const filtered = useMemo(() => {
    const rows = cards.filter((card) => {
      const haystack = `${card.title} ${card.dek} ${card.category}`.toLowerCase();
      if (query && !haystack.includes(query)) return false;
      if (selected.size && !card.countries.some((country) => selected.has(country.iso3))) return false;
      return true;
    });
    const sort = search.sort ?? "interest";
    rows.sort((a, b) => {
      if (sort === "recency") return (b.pageDay ?? "").localeCompare(a.pageDay ?? "");
      if (sort === "coverage") return b.countries.reduce((sum, item) => sum + item.mentions, 0) - a.countries.reduce((sum, item) => sum + item.mentions, 0);
      return (a.rankIndex || 999) - (b.rankIndex || 999) || b.rankScore - a.rankScore;
    });
    return rows;
  }, [cards, query, search.sort, search.country]);

  const cardHeight = 148;
  const view = 420;
  const start = Math.max(0, Math.floor(scroll / cardHeight) - 1);
  const end = Math.min(filtered.length, start + Math.ceil(view / cardHeight) + 3);
  const windowed = filtered.slice(start, end);

  function toggleCountry(iso3: string) {
    const next = new Set(selected);
    if (next.has(iso3)) next.delete(iso3);
    else if (next.size < 10) next.add(iso3);
    onSearch({ ...search, country: [...next].join(",") || undefined });
  }

  return (
    <section className="topic-deck" aria-label="All topics">
      <h2>All topics</h2>
      <div className="deck-tools">
        <label>
          <span className="sr-only">Search topics</span>
          <input
            value={search.q ?? ""}
            placeholder="Search topics"
            onChange={(event) => onSearch({ ...search, q: event.target.value || undefined })}
          />
        </label>
        <label>
          <span className="sr-only">Sort</span>
          <select
            value={search.sort ?? "interest"}
            onChange={(event) => onSearch({ ...search, sort: event.target.value })}
          >
            <option value="interest">Interest</option>
            <option value="recency">Recency</option>
            <option value="coverage">Coverage</option>
          </select>
        </label>
        <details className="country-filter">
          <summary>Countries{selected.size ? ` (${selected.size})` : ""}</summary>
          <div className="country-menu">
            {countries.map((country) => (
              <label key={country.iso3}>
                <input
                  type="checkbox"
                  checked={selected.has(country.iso3)}
                  onChange={() => toggleCountry(country.iso3)}
                />
                {country.name}
              </label>
            ))}
          </div>
        </details>
      </div>
      <div
        className="deck-scroll"
        onScroll={(event) => setScroll(event.currentTarget.scrollTop)}
      >
        <div style={{ height: filtered.length * cardHeight, position: "relative" }}>
          <div style={{ position: "absolute", top: start * cardHeight, left: 0, right: 0 }}>
            {windowed.map((card, offset) => {
              const emotions = card.sentiment.filter((item) => item.emotion !== "unrated" && item.score > 0);
              const rank = start + offset + 1;
              return (
              <article key={card.slug} className="deck-card" style={{ height: cardHeight - 8 }}>
                <div className="deck-rank" style={{ color: intensity(card.rankScore) }} title={`Interest score ${Math.round(card.rankScore)}`}>
                  {rank}
                </div>
                <div className="deck-body">
                  <Link to={pageHref({ ...search, topic: card.slug })}>
                    <strong className="deck-title">{card.title}</strong>
                  </Link>
                  <div
                    className="bias-bar"
                    aria-label={`Bias from published raters. Left ${card.bias.left}%, center ${card.bias.center}%, right ${card.bias.right}%, unrated ${card.bias.unrated}%.`}
                  >
                    <span style={{ width: `${card.bias.left}%` }} className="bias-left" title="Left" />
                    <span style={{ width: `${card.bias.center}%` }} className="bias-center" title="Center" />
                    <span style={{ width: `${card.bias.right}%` }} className="bias-right" title="Right" />
                    <span style={{ width: `${card.bias.unrated}%` }} className="bias-unrated" title="Unrated" />
                  </div>
                  <p className="fine">
                    {emotions.length
                      ? emotions.map((item) => `${item.emotion} ${item.score}`).join(" · ")
                      : "Sentiment unrated"}
                  </p>
                  <div className="flag-row">
                    {card.countries.slice(0, 8).map((country) => (
                      <button key={country.iso3} type="button" onClick={() => toggleCountry(country.iso3)} title={countryByCode(country.iso3)?.name ?? country.iso3}>
                        <span aria-hidden="true">{flag(country.iso3)}</span>
                        <span className="sr-only">{country.iso3}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </article>
              );
            })}
            {filtered.length === 0 && <p className="fine">No topic matches that search.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
