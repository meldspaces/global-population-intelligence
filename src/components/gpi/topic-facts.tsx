import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import type { DayStory, ReportDetail } from "@/lib/gpi/reports";
import { EmptyData } from "@/components/gpi/empty-data";
import { cleanSummary, humanDate, publicSentence } from "@/lib/gpi/public-copy";
import { pageHref, type PageSearch } from "@/lib/gpi/url-state";

function postId(url: string, explicit: string | null): string | null {
  if (explicit) return explicit;
  const match = url.match(/status\/(\d+)/);
  return match?.[1] ?? null;
}

export function DayStories({ day, stories, search }: { day: string; stories: DayStory[]; search: PageSearch }) {
  return (
    <section className="topic-facts" aria-label="Stories">
      <h2>Stories</h2>
      {stories.length === 0 && <EmptyData />}
      <div className="news-grid">
        {stories.map((story) => (
          <article key={story.url} className="news-card">
            {story.image && <img src={story.image} alt="" />}
            <span className="news-source">
              {story.icon && <img src={story.icon} alt="" />}
              {humanDate(story.publishedOn ?? day)}
            </span>
            <a href={story.url}><strong>{story.title}</strong></a>
            {story.summary && <span>{story.summary}</span>}
            <Link to={pageHref({ ...search, topic: story.slug, date: day })} className="topic-chip">
              {story.label}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export function TopicFacts({ report, search }: { report: ReportDetail; search: PageSearch }) {
  const links = report.links.filter((link) => link.relevance >= 60 && link.linkStatus !== "dead");
  const posts = links.filter((link) => link.kind === "social").slice(0, 10);
  const stories = links.filter((link) => link.kind !== "social" && link.kind !== "data").slice(0, 10);
  const sources = links.filter((link) => link.kind === "data");

  useEffect(() => {
    if (!posts.length) return;
    const script = document.createElement("script");
    script.src = "https://platform.twitter.com/widgets.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, [posts.length, report.slug]);

  return (
    <section className="topic-facts" aria-label="Topic evidence">
      <h2>People named in the sources</h2>
      {report.people.length === 0 && <EmptyData />}
      <div className="people-row">
        {report.people.map((person) => (
          <article key={`${person.name}-${person.sourceUrl}`} className="person-card">
            {person.photoUrl ? <img src={person.photoUrl} alt="" /> : <span className="person-fallback" aria-hidden="true">{person.name.slice(0, 1)}</span>}
            <strong>{person.name}</strong>
            <span>{person.role}</span>
            <a href={person.wikiUrl || person.sourceUrl}>{person.wikiUrl ? "Profile" : person.sourceTitle}</a>
          </article>
        ))}
      </div>

      <h2>Posts</h2>
      {posts.length === 0 && <EmptyData />}
      <div className="post-row">
        {posts.map((post) => {
          const id = postId(post.url, post.postId);
          return id ? (
            <blockquote key={post.url} className="twitter-tweet" data-dnt="true">
              <a href={post.url}>{post.title}</a>
            </blockquote>
          ) : (
            <a key={post.url} href={post.url} className="news-card">
              <strong>{post.title}</strong>
              <span className="fine">{post.account ? `@${post.account}` : "Post"} · {post.publishedOn ? humanDate(post.publishedOn) : "Undated"}</span>
            </a>
          );
        })}
      </div>

      <h2>Stories</h2>
      {stories.length === 0 && <EmptyData />}
      <div className="news-grid">
        {stories.map((story) => (
          <a key={story.url} href={story.url} className="news-card">
            {story.ogImage && <img src={story.ogImage} alt="" />}
            <span className="news-source">
              {story.faviconUrl && <img src={story.faviconUrl} alt="" />}
              {story.publishedOn ? humanDate(story.publishedOn) : "Undated"}
            </span>
            <strong>{story.title}</strong>
            <span>{cleanSummary(story.summary) || cleanSummary(story.excerpt) || story.title}</span>
            <span className="topic-chip">{report.tabLabel}</span>
          </a>
        ))}
      </div>

      <h2>Sources for this reading</h2>
      <ul className="source-list">
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url}>{source.title}</a>
            {publicSentence(source.relevanceReason) && <span className="fine">{publicSentence(source.relevanceReason)}</span>}
          </li>
        ))}
        {sources.length === 0 && <li className="fine">The statistical source is named on the chart.</li>}
      </ul>
      <p className="fine">
        <a href={pageHref(search)}>This address</a> is the shareable state of the page.
      </p>
    </section>
  );
}
