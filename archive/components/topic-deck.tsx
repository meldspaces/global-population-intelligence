import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { flagEmoji } from "@/lib/gpi/flags";
import { countryByCode } from "@/lib/gpi/model";
import type { TopicDeckCard } from "@/lib/gpi/reports";
import { pageHref, type PageSearch } from "@/lib/gpi/url-state";

function heatClass(score: number): string {
  return `rank-heat-${Math.min(9, Math.max(0, Math.floor(score / 10)))}`;
}

function shareClass(percent: number): string {
  return `share-${Math.min(20, Math.max(0, Math.round(percent / 5)))}`;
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
  const [picker, setPicker] = useState("");
  const [open, setOpen] = useState(false);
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

  const picked = countries.filter((country) => country.name.toLowerCase().includes(picker.toLowerCase()));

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
        <div className="country-picker">
          <button type="button" className="picker-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            Countries{selected.size ? ` (${selected.size})` : ""}
          </button>
          {selected.size > 0 && (
            <div className="picker-chips">
              {[...selected].map((iso3) => (
                <button key={iso3} type="button" className="picker-chip" onClick={() => toggleCountry(iso3)}>
                  <span aria-hidden="true">{flagEmoji(iso3)}</span>
                  {countryByCode(iso3)?.name ?? iso3}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          )}
          {open && (
            <div className="picker-panel">
              <input value={picker} onChange={(event) => setPicker(event.target.value)} placeholder="Search countries" />
              <ul>
                {picked.map((country) => {
                  const on = selected.has(country.iso3);
                  return (
                    <li key={country.iso3}>
                      <button type="button" aria-pressed={on} disabled={!on && selected.size >= 10} onClick={() => toggleCountry(country.iso3)}>
                        <span aria-hidden="true">{flagEmoji(country.iso3)}</span>
                        {country.name}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
      <div className="deck-scroll">
        {filtered.map((card, index) => {
          const emotions = card.sentiment.filter((item) => item.emotion !== "unrated" && item.score > 0);
          return (
            <article key={card.slug} className="deck-card">
              <div className={`deck-rank ${heatClass(card.rankScore)}`} title={`Interest score ${Math.round(card.rankScore)}`}>
                {index + 1}
              </div>
              <div className="deck-body">
                <Link to={pageHref({ ...search, topic: card.slug })}>
                  <strong className="deck-title">{card.title}</strong>
                </Link>
                <div className="bias-bar" aria-label={`Bias from published raters. Left ${card.bias.left}%, center ${card.bias.center}%, right ${card.bias.right}%, unrated ${card.bias.unrated}%.`}>
                  <span className={`bias-left ${shareClass(card.bias.left)}`} title="Left" />
                  <span className={`bias-center ${shareClass(card.bias.center)}`} title="Center" />
                  <span className={`bias-right ${shareClass(card.bias.right)}`} title="Right" />
                  <span className={`bias-unrated ${shareClass(card.bias.unrated)}`} title="Unrated" />
                </div>
                <p className="fine">{emotions.length ? emotions.map((item) => `${item.emotion} ${item.score}`).join(" · ") : "No available data"}</p>
                <div className="flag-row">
                  {card.countries.slice(0, 8).map((country) => (
                    <button key={country.iso3} type="button" onClick={() => toggleCountry(country.iso3)} title={countryByCode(country.iso3)?.name ?? country.iso3}>
                      <span aria-hidden="true">{flagEmoji(country.iso3)}</span>
                      <span className="sr-only">{country.iso3}</span>
                    </button>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
        {filtered.length === 0 && <p className="empty-data">No available data</p>}
      </div>
    </section>
  );
}
