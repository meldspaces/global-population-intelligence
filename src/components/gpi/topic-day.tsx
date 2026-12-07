import { useState } from "react";
import type { TopicDayPage, TopicPlace } from "@/lib/gpi/reports";
import { countryByCode } from "@/lib/gpi/model";
import { cleanSummary, humanDate, publicSentence } from "@/lib/gpi/public-copy";
import { SITE_URL } from "@/lib/gpi/site";

export function TopicDay({
  topic,
  onDay,
  iso = null,
}: {
  topic: TopicDayPage;
  onDay?: (day: string) => void;
  iso?: string | null;
}) {
  const days = topic.days.length ? topic.days : [topic.day];
  const index = Math.max(days.indexOf(topic.day), 0);
  const pageUrl = iso
    ? `${SITE_URL}/days/${topic.day}/${topic.slug}/${iso}`
    : `${SITE_URL}/days/${topic.day}/${topic.slug}`;
  const embedUrl = `${SITE_URL}/embed/days/${topic.day}/${topic.slug}`;
  const [copied, setCopied] = useState("");

  async function share() {
    const payload = { title: topic.label, text: topic.factCheck, url: pageUrl };
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share(payload);
      return;
    }
    await navigator.clipboard.writeText(pageUrl);
    setCopied("Link copied");
  }

  async function copyEmbed() {
    const snippet = `<iframe src="${embedUrl}" title="${topic.label}" width="100%" height="720"></iframe>`;
    await navigator.clipboard.writeText(snippet);
    setCopied("Embed code copied");
  }

  return (
    <article className="topic-day">
      <p className="kicker">
        {humanDate(topic.day)}
      </p>
      <h1>{topic.label}</h1>
      {onDay && (
        <div className="day-controls">
          <div className="day-readout">
            <span>{formatDay(topic.day)}</span>
            <span className="fine">
              {index + 1} of {days.length} days on this topic
            </span>
          </div>
          <label className="day-slider">
            <span className="sr-only">Timelapse</span>
            <input
              type="range"
              min={0}
              max={Math.max(days.length - 1, 0)}
              step={1}
              value={index}
              onChange={(event) => onDay(days[Number(event.target.value)] ?? topic.day)}
            />
          </label>
          <label className="day-calendar">
            <span>Calendar</span>
            <input
              type="date"
              min={days[0]}
              max={days[days.length - 1]}
              value={topic.day}
              onChange={(event) => {
                if (event.target.value) onDay(nearest(days, event.target.value));
              }}
            />
          </label>
        </div>
      )}
      {(cleanSummary(topic.summary) || publicSentence(topic.label)) && <p className="lede">{cleanSummary(topic.summary) || publicSentence(topic.label)}</p>}
      <section aria-label="Analysis">
        <h2>Analysis</h2>
        <p>
          {humanDate(topic.day)}
          {publicSentence(topic.factCheck) ? `. ${publicSentence(topic.factCheck)}` : ""}
        </p>
      </section>
      <section aria-label="Places">
        <h2>Places</h2>
        <PlaceList places={topic.places} />
      </section>
      <section aria-label="Top posts">
        <h2>Top posts</h2>
        {topic.posts.length === 0 ? (
          <p className="fine">No available data</p>
        ) : (
          <ul className="link-list">
            {topic.posts.map((post) => (
              <li key={post.url}>
                <a href={post.url}>{post.title}</a>
                <span>
                  {post.account ? `@${post.account}` : "Report"}
                  {post.publishedOn ? ` · ${humanDate(post.publishedOn)}` : ""}
                  {post.excerpt ? ` · ${post.excerpt}` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="share-row">
        <button type="button" className="text-button" onClick={() => void share()}>
          Share
        </button>
        <button type="button" className="text-button" onClick={() => void copyEmbed()}>
          Copy embed
        </button>
        {copied && <span className="fine">{copied}</span>}
      </p>
    </article>
  );
}

function PlaceList({ places }: { places: TopicPlace[] }) {
  const countries = new Map<string, TopicPlace[]>();
  for (const place of places) {
    const list = countries.get(place.iso3) ?? [];
    list.push(place);
    countries.set(place.iso3, list);
  }
  if (countries.size === 0) {
    return <p className="fine">No available data</p>;
  }
  return (
    <ul className="link-list">
      {[...countries].map(([iso, rows]) => {
        const named = rows.filter((place) => place.level !== "country");
        return (
          <li key={iso}>
            <span>{countryByCode(iso)?.name ?? iso}</span>
            {named.length === 0 ? (
              <span>No city named yet. A later source can add one. No city rate is estimated.</span>
            ) : (
              named.map((place) => (
                <span key={`${place.day}-${place.name}`}>
                  {place.name} · {place.level} · {place.day}
                  {place.url ? (
                    <>
                      {" · "}
                      <a href={place.url}>Source</a>
                    </>
                  ) : null}
                  {" · "}
                  {place.note}
                </span>
              ))
            )}
          </li>
        );
      })}
    </ul>
  );
}

function formatDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, (month ?? 1) - 1, date ?? 1)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function nearest(days: string[], day: string): string {
  if (days.includes(day)) return day;
  return days.reduce((best, item) => (Math.abs(Date.parse(item) - Date.parse(day)) < Math.abs(Date.parse(best) - Date.parse(day)) ? item : best));
}
