// @ts-nocheck
/** Upsert one parsed news or interest file. Safe to run twice. Does not delete a row. */

import { matchTopic } from "./topic-match.mjs";
import { publicTopicTitle } from "./short-title.mjs";
import { STORED_TITLES } from "./topic-names.mjs";

export async function storeParsedNews(client, parsed) {
  const catalog = await client.query(`select slug, normalized_key as "normalizedKey" from reports`);
  const known = new Set(catalog.rows.map((row) => row.slug));
  let articles = 0;
  let skipped = 0;
  for (const article of parsed.articles) {
    const match = matchTopic(
      { slug: article.slug, name: article.title, summary: article.summary },
      catalog.rows,
    );
    const slug = match.slug || article.slug;
    if (!known.has(slug)) {
      if (!article.create && !match.matched) {
        skipped += 1;
        continue;
      }
      await client.query(
        `insert into reports
           (slug, title, dek, tab_label, category, icon_key, priority, evidence, as_of, series_codes, analysis, span)
         values ($1, $2, $3, $4, 'other', 'globe', 70, 60, $5::date, '{}', '[]'::jsonb, 'regular')
         on conflict (slug) do nothing`,
        [slug, publicTopicTitle(article.title, article.summary, slug, STORED_TITLES[slug] ?? ""), article.summary, publicTopicTitle(article.title, article.summary, slug, STORED_TITLES[slug] ?? ""), parsed.date],
      );
      known.add(slug);
      catalog.rows.push({ slug, normalizedKey: slug });
    }
    let topicLabel = publicTopicTitle(article.title, article.summary, slug, STORED_TITLES[slug] ?? "");
    try {
      await client.query(
        `insert into interest_findings
           (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
         values ($1::date, $2, 'other', $3, $4, $5, $6, $4, 'shipped', 'press')
         on conflict (observed_on, report_slug) do update set
           topic = excluded.topic,
           summary = excluded.summary,
           source_url = excluded.source_url,
           priority = excluded.priority,
           pipeline_status = 'shipped',
           channel = 'press'`,
        [parsed.date, topicLabel, article.summary, slug, article.priority ?? 70, article.url],
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (!/interest_findings_observed_on_topic_key/.test(message)) throw error;
      topicLabel = `${topicLabel} ${slug.replace(/-/g, " ")}`.split(/\s+/).slice(0, 5).join(" ");
      await client.query(
        `insert into interest_findings
           (observed_on, topic, category, summary, search_query, priority, source_url, report_slug, pipeline_status, channel)
         values ($1::date, $2, 'other', $3, $4, $5, $6, $4, 'shipped', 'press')
         on conflict (observed_on, report_slug) do update set
           topic = excluded.topic,
           summary = excluded.summary,
           source_url = excluded.source_url,
           priority = excluded.priority,
           pipeline_status = 'shipped',
           channel = 'press'`,
        [parsed.date, topicLabel, article.summary, slug, article.priority ?? 70, article.url],
      );
    }
    await client.query(
      `update interest_findings set priority = $3
       where observed_on = $1::date and report_slug = $2`,
      [parsed.date, slug, article.priority ?? 70],
    );
    if (!match.matched) {
      await client.query(
        `update reports set span = $2, priority = $3, title = case when span = 'minor' then title else $4 end
         where slug = $1`,
        [slug, article.headline === false ? "minor" : "regular", article.priority ?? 70, publicTopicTitle(article.title, article.summary, slug, STORED_TITLES[slug] ?? "")],
      );
    }
    await client.query(
      `insert into report_links
         (report_id, kind, title, url, published_on, excerpt, summary, relevance, relevance_reason)
       select r.id, $2, $3, $4, $5::date, $6, $6, 80, 'Published source already cited for this topic.'
       from reports r
       where r.slug = $1
       on conflict (report_id, url) do update set
         title = excluded.title,
         excerpt = excluded.excerpt,
         summary = excluded.summary,
         published_on = excluded.published_on`,
      [slug, article.kind, article.title, article.url, article.publishedOn, article.summary],
    );
    articles += 1;
  }
  return { articles, skipped };
}

export async function storeParsedInterest(client, parsed) {
  const catalog = await client.query(`select slug, normalized_key as "normalizedKey" from reports`);
  const unmatched = [];
  let stored = 0;
  for (const signal of parsed.signals) {
    const match = matchTopic({ slug: signal.slug, name: signal.name }, catalog.rows);
    if (!match.matched || !match.slug) {
      unmatched.push(signal.name || signal.slug || "unnamed");
      continue;
    }
    await client.query(
      `insert into topic_interest
         (observed_on, report_slug, score, posts, engagements, terms, sample_urls)
       values ($1::date, $2, $3, $4, $5, $6::text[], $7::text[])
       on conflict (observed_on, report_slug) do update set
         score = excluded.score,
         posts = excluded.posts,
         engagements = excluded.engagements,
         terms = excluded.terms,
         sample_urls = excluded.sample_urls`,
      [
        parsed.date,
        match.slug,
        signal.score,
        signal.posts,
        signal.engagements,
        signal.terms,
        signal.sampleUrls,
      ],
    );
    stored += 1;
  }
  let posts = 0;
  for (const post of parsed.posts ?? []) {
    const match = matchTopic({ slug: post.slug, name: post.name }, catalog.rows);
    if (!match.matched || !match.slug) {
      unmatched.push(post.name || post.slug || post.url);
      continue;
    }
    const published = post.postedAt ? String(post.postedAt).slice(0, 10) : parsed.date;
    await client.query(
      `insert into report_links
         (report_id, kind, title, url, account, published_on, excerpt, relevance, relevance_reason, post_id, engagements, posted_at)
       select r.id, 'social', $2, $3, $4, $5::date, $6, 80, 'Stored from the interest file.', $7, $8, $9::timestamptz
       from reports r
       where r.slug = $1
       on conflict (report_id, url) do update set
         account = excluded.account,
         post_id = excluded.post_id,
         engagements = excluded.engagements,
         posted_at = excluded.posted_at,
         title = excluded.title`,
      [
        match.slug,
        post.title,
        post.url,
        post.handle || null,
        published,
        post.handle ? `@${post.handle}` : null,
        post.postId,
        post.engagements,
        post.postedAt,
      ],
    );
    posts += 1;
  }
  return { stored, unmatched, posts };
}
