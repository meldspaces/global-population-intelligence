import {
  dateYear as dateYearValue,
  isDailyDate as isDailyDateValue,
  legacyPathToSearch as legacyPathToSearchValue,
  normalizeCountry as normalizeCountryValue,
  normalizeDate as normalizeDateValue,
  normalizeTopic as normalizeTopicValue,
  pageHref as pageHrefValue,
  parsePageSearch as parsePageSearchValue,
  timelineMarks as timelineMarksValue,
  topicSpanMarks as topicSpanMarksValue,
  snapDate as snapDateValue,
  countryList as pageUrlCountryList,
  toggleCountryList as toggleCountryListValue,
  COUNTRY_LIMIT as COUNTRY_LIMIT_VALUE,
  DAILY_START as DAILY_START_VALUE,
  YEAR_MAX as YEAR_MAX_VALUE,
  YEAR_MIN as YEAR_MIN_VALUE,
} from "../../../scripts/page-url.mjs";

export const DAILY_START: string = DAILY_START_VALUE;
export const YEAR_MIN: number = YEAR_MIN_VALUE;
export const YEAR_MAX: number = YEAR_MAX_VALUE;
export const COUNTRY_LIMIT: number = COUNTRY_LIMIT_VALUE;

export type PageSearch = {
  country?: string;
  date?: string;
  topic?: string;
  region?: string;
  sort?: string;
  chart?: string;
  series?: string;
  compare?: string;
  scale?: string;
  log?: string;
  q?: string;
  map?: string;
};

export function countryList(raw: string | null | undefined): string[] {
  return pageUrlCountryList(raw);
}

export function toggleCountryList(current: string[], iso: string, limit = COUNTRY_LIMIT): string[] {
  return toggleCountryListValue(current, iso, limit);
}

export function normalizeTopic(raw: string | null | undefined): string | null {
  return normalizeTopicValue(raw);
}

export function normalizeCountry(raw: string | null | undefined): string | null {
  return normalizeCountryValue(raw);
}

export function normalizeDate(raw: string | null | undefined): string | null {
  return normalizeDateValue(raw);
}

export function isDailyDate(date: string | null | undefined): date is string {
  return Boolean(isDailyDateValue(date));
}

export function dateYear(date: string | null | undefined): number | null {
  return dateYearValue(date);
}

export function parsePageSearch(search: Record<string, unknown>): PageSearch {
  return parsePageSearchValue(search);
}

export function pageHref(search: PageSearch): string {
  return pageHrefValue(search);
}

export function timelineMarks(recordedDays: string[], today: string): string[] {
  return timelineMarksValue(recordedDays, today);
}

export function topicSpanMarks(days: string[], historyStart?: number | null): string[] {
  return topicSpanMarksValue(days, historyStart);
}

export function snapDate(date: string, marks: string[]): string {
  return snapDateValue(date, marks);
}

export function legacyPathToSearch(pathname: string): PageSearch | null {
  return legacyPathToSearchValue(pathname);
}
