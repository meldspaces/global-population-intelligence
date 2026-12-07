import iso2 from "@/lib/gpi/iso2.json";

const ISO3 = new Map(Object.entries(iso2 as Record<string, string>).map(([alpha2, alpha3]) => [alpha3, alpha2]));

export function flagEmoji(iso3: string): string {
  const alpha2 = ISO3.get(iso3);
  if (!alpha2) return "";
  return [...alpha2.toUpperCase()].map((char) => String.fromCodePoint(127397 + char.charCodeAt(0))).join("");
}
