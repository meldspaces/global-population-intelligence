import { pageHref } from "@/lib/gpi/url-state";

export const SITE_NAME = "Global Population Intelligence";
export const SITE_URL = "https://global-population-intelligence-production.up.railway.app";
export const SOURCE_URL = "https://github.com/meldspaces/global-population-intelligence";
export const LINKEDIN_URL = "https://www.linkedin.com/in/thurin/";
export const SITE_DESCRIPTION =
  "The day's public topics, with the country in the story on the map. Historical tables stay annual. A count is added only when it is the same measure.";

export function topicPath(day: string, slug: string, iso?: string | null): string {
  return pageHref({
    date: day,
    topic: slug,
    ...(iso ? { country: iso } : {}),
  });
}

