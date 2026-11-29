import type { TopicDayPage } from "@/lib/gpi/reports";

export function TopicDay({ topic }: { topic: TopicDayPage }) {
  const total = topic.requests.reduce((sum, row) => sum + row.hits, 0);
  return (
    <article className="topic-day">
      <p className="kicker">
        {topic.day} · {topic.label}
      </p>
      <h1>{topic.label}</h1>
      <p className="lede">{topic.summary}</p>
      <p className="finding">{topic.trendNote}</p>
      <p className="fine">
        On the timeline {topic.daysOnRecord} recorded {topic.daysOnRecord === 1 ? "day" : "days"}.
        Consecutive recorded days: {topic.streak}. This label: {topic.labelStreak}.
      </p>
      <section aria-label="Fact check">
        <h2>Fact check</h2>
        <p>{topic.factCheck}</p>
      </section>
      <section aria-label="Social posts">
        <h2>Posts recorded this day</h2>
        {topic.posts.length === 0 ? (
          <p className="fine">No social post was stored for this topic on this day.</p>
        ) : (
          <ul className="link-list">
            {topic.posts.map((post) => (
              <li key={post.url}>
                <a href={post.url}>{post.title}</a>
                <span>
                  {post.account ? `@${post.account}` : "Social"}
                  {post.publishedOn ? ` · ${post.publishedOn}` : ""}
                  {post.excerpt ? ` · ${post.excerpt}` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="fine">
        Requests for this page today: {total}
        {topic.requests.length
          ? ` (${topic.requests.map((row) => `${row.country} ${row.hits}`).join(", ")}).`
          : ". "}
        A country code is kept only when the host sends one. No address and no precise location is stored.
      </p>
    </article>
  );
}
