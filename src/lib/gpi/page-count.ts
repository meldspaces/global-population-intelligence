import { createServerFn } from "@tanstack/react-start";

export const notePage = createServerFn({ method: "POST" })
  .validator((path: string) => {
    if (!/^\/days\/\d{4}-\d{2}-\d{2}\/[a-z0-9-]{1,80}(\/[A-Z]{3})?$/.test(path)) throw new Error("Bad path");
    return path;
  })
  .handler(async ({ data: path }) => {
    const { getRequestHeader } = await import("@tanstack/react-start/server");
    const raw = getRequestHeader("cf-ipcountry") || getRequestHeader("x-vercel-ip-country") || "";
    const country = /^[A-Za-z]{2}$/.test(raw) ? raw.toUpperCase() : "";
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const day = new Date().toISOString().slice(0, 10);
    await sql`
      insert into page_days (observed_on, path, country, hits)
      values (cast(${day} as date), ${path}, ${country}, 1)
      on conflict (observed_on, path, country)
      do update set hits = page_days.hits + 1
    `;
  });

export const viewerCountry = createServerFn({ method: "GET" }).handler(async (): Promise<string | null> => {
  const { getRequestHeader } = await import("@tanstack/react-start/server");
  const raw = getRequestHeader("cf-ipcountry") || getRequestHeader("x-vercel-ip-country") || "";
  if (!/^[A-Za-z]{2}$/.test(raw)) return null;
  const codes = (await import("@/lib/gpi/iso2.json")).default as Record<string, string>;
  return codes[raw.toUpperCase()] ?? null;
});
