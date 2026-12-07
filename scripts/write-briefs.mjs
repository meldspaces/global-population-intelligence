import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseBriefFile } from "./brief-file.mjs";
import { dayBrief, sourceHost, topicBrief } from "./public-copy.mjs";

export function briefPath(root, day) {
  const flag = process.argv.indexOf("--briefs");
  if (flag >= 0 && process.argv[flag + 1]) return process.argv[flag + 1];
  if (process.env.GPI_BRIEF_FILE) return process.env.GPI_BRIEF_FILE;
  const guessed = join(root, "data", "briefs", `${day}.json`);
  return existsSync(guessed) ? guessed : null;
}

export async function writeDayCopy(client, day, root) {
  const findings = await client.query(
    `select distinct on (f.report_slug)
            f.report_slug as slug,
            r.title,
            c.source_url
     from interest_findings f
     join reports r on r.slug = f.report_slug
     left join topic_context c
       on c.report_slug = f.report_slug and c.observed_on = f.observed_on
     where f.observed_on = $1::date
     order by f.report_slug, f.priority desc`,
    [day],
  );
  let topics = 0;
  const titles = [];
  for (const row of findings.rows) {
    titles.push(row.title);
    const summary = topicBrief({ title: row.title, source: sourceHost(row.source_url), day });
    if (!summary) continue;
    await client.query(
      `insert into topic_briefs (observed_on, report_slug, summary, origin)
       values ($1::date, $2, $3, 'pipeline')
       on conflict (observed_on, report_slug) do update set
         summary = excluded.summary,
         updated_at = now()
       where topic_briefs.origin = 'pipeline'`,
      [day, row.slug, summary],
    );
    topics += 1;
  }
  const summary = dayBrief(day, titles);
  if (summary) {
    await client.query(
      `insert into day_briefs (observed_on, summary, origin)
       values ($1::date, $2, 'pipeline')
       on conflict (observed_on) do update set
         summary = excluded.summary,
         updated_at = now()
       where day_briefs.origin = 'pipeline'`,
      [day, summary],
    );
  }
  const assisted = await applyBriefFile(client, day, root);
  return { topics, day: Boolean(summary), assisted };
}

export async function storeAssistantBriefs(client, parsed) {
  const day = parsed.date;
  let stored = 0;
  if (parsed.day) {
    await client.query(
      `insert into day_briefs (observed_on, summary, origin)
       values ($1::date, $2, 'assistant')
       on conflict (observed_on) do update set
         summary = excluded.summary,
         origin = 'assistant',
         updated_at = now()`,
      [day, parsed.day],
    );
    stored += 1;
  }
  for (const topic of parsed.topics) {
    const known = await client.query(`select 1 from reports where slug = $1`, [topic.slug]);
    if (!known.rowCount) continue;
    await client.query(
      `insert into topic_briefs (observed_on, report_slug, summary, origin)
       values ($1::date, $2, $3, 'assistant')
       on conflict (observed_on, report_slug) do update set
         summary = excluded.summary,
         origin = 'assistant',
         updated_at = now()`,
      [day, topic.slug, topic.summary],
    );
    stored += 1;
  }
  return stored;
}

async function applyBriefFile(client, day, root) {
  const path = briefPath(root, day);
  if (!path) return 0;
  const parsed = parseBriefFile(await readFile(path, "utf8"), day);
  if (parsed.date !== day) return 0;
  return storeAssistantBriefs(client, parsed);
}

export async function markInterest(client, day, ready) {
  await client.query(
    `insert into day_flags (observed_on, interest)
     values ($1::date, $2)
     on conflict (observed_on) do update set
       interest = case
         when day_flags.interest = 'ready' and excluded.interest = 'pending_x' then 'ready'
         else excluded.interest
       end,
       updated_at = now()`,
    [day, ready ? "ready" : "pending_x"],
  );
}
