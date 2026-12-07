import { Link } from "@tanstack/react-router";
import type { DayPost } from "@/lib/gpi/reports";
import { pageHref } from "@/lib/gpi/url-state";

export function DayPosts({ day, posts }: { day: string | null; posts: DayPost[] }) {
  const social = posts.filter((post) => post.kind === "social");
  const press = posts.filter((post) => post.kind !== "social");
  return (
    <section className="series-index" aria-label="Posts for this day">
      <h2>Posts</h2>
      <p className="fine">
        {day ? `As of ${day}.` : "No day is selected."} X and local sources stored for that day's topics. A post is not a country-year figure.
      </p>
      <ul>
        {social.length === 0 && <li>No social post is stored for this day.</li>}
        {social.map((post) => (
          <li key={post.url}>
            <a href={post.url}>{post.title}</a>
            <span className="fine">
              {post.account ? `@${post.account}` : "Unsigned"}
              {post.publishedOn ? ` · ${post.publishedOn}` : ""} · {post.label}
              {post.excerpt ? ` · ${post.excerpt}` : ""}
            </span>
            {day && (
              <Link to={pageHref({ date: day, topic: post.slug })}>Topic</Link>
            )}
          </li>
        ))}
      </ul>
      {press.length > 0 && (
        <>
          <h2>Press for this day</h2>
          <ul>
            {press.map((post) => (
              <li key={post.url}>
                <a href={post.url}>{post.title}</a>
                <span className="fine">
                  {post.publishedOn ? `${post.publishedOn} · ` : ""}
                  {post.label}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
