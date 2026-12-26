// @ts-nocheck
/**
 * Focus country and chart series named by the stored article.
 * An existing focus or a non-empty series list is left in place.
 */

export const TOPIC_PLACES = [
  { slug: "serbia-factory-blast", focus: "SRB", series: ["disaster_deaths"], countries: ["SRB"] },
  { slug: "haiti-carrefour-displacement", focus: "HTI", series: ["conflict_idps", "refugee_origin", "refugee_asylum"], countries: ["HTI"] },
  { slug: "south-sudan-famine", focus: "SSD", series: ["food_insecurity", "calorie_supply"], countries: ["SSD"] },
  { slug: "us-china-chip-curbs", focus: "USA", series: ["high_tech_export_share", "gdp_per_capita"], countries: ["USA", "CHN"] },
  { slug: "hormuz-mines", focus: "IRN", series: ["conflict_deaths", "gdp_per_capita"], countries: ["IRN"] },
  { slug: "venezuela-tps-case", focus: "VEN", series: ["net_migration", "refugee_origin"], countries: ["VEN"] },
  { slug: "tonga-fiji-drought", focus: "TON", series: ["temperature_anomaly", "calorie_supply"], countries: ["TON", "FJI"] },
  { slug: "telangana-farm-drought", focus: "IND", series: ["temperature_anomaly"], countries: ["IND"] },
  { slug: "gabon-migrant-checks", focus: "GAB", series: ["net_migration"], countries: ["GAB"] },
  { slug: "venezuela-migrant-returns", focus: "VEN", series: ["net_migration"], countries: ["VEN"] },
];

export async function applyTopicPlaces(client) {
  let updated = 0;
  for (const place of TOPIC_PLACES) {
    const report = await client.query(
      `update reports
       set focus_iso = coalesce(focus_iso, $2),
           series_codes = case when series_codes is null or series_codes = '{}' then $3::text[] else series_codes end,
           updated_at = now()
       where slug = $1`,
      [place.slug, place.focus, place.series],
    );
    updated += report.rowCount ?? 0;
    for (const iso of place.countries) {
      await client.query(
        `insert into topic_country (topic_slug, country_code, date_key, mentions)
         select $1, $2, 'Y:2026', 1
         where exists (select 1 from dim_topic where slug = $1)
           and exists (select 1 from dim_country where code = $2)
           and exists (select 1 from dim_date where date_key = 'Y:2026')
         on conflict (topic_slug, country_code, date_key) do nothing`,
        [place.slug, iso],
      );
    }
  }
  return updated;
}
