// @ts-nocheck
/**
 * Public names taken from the stored article for that slug.
 * The slug stays. No finding, link, or report row is deleted.
 */

export const STORED_TITLES = {
  "brooklyn-deaths": "Brooklyn home fire",
  "brooklyn-deaths-2": "Brooklyn building collapse",
  "authorities-deaths": "Michoacan cartel raid",
  "united-nations-deaths": "UN Lebanon inquiry",
  "german-deaths": "German embassy strike",
  "iran-deaths-2": "Bahrain radar strike",
  "nairobi-deaths": "Nairobi collapse toll",
  "nairobi-deaths-2": "Nairobi site collapse",
  "krak-deaths": "Krakow mass shooting",
  "lent-crash": "Lent bus crash",
  "pan-crash": "Juarez bus crash",
  "ilam-deaths": "Ilam bus crash",
  "sarov-accident": "Sarov nuclear accident",
  "kuwait-drone-strike": "Kuwait drone strike",
  "niger-attacks": "Niger guard attack",
  "uk-heat-deaths": "UK heat deaths",
  "nigeria-plateau-attacks": "Plateau gunmen attacks",
  "hasakah-bombing": "Hasakah checkpoint bombing",
  "islamic-state-deaths": "Ituri rebel attacks",
  "global-conflict-2025": "Global conflict 2025",
  "uganda-congo-withdrawal": "Uganda Lubero withdrawal",
  "gambia-election": "Gambia election",
  "yemen-conflict": "Yemen conflict",
  "haiti-carrefour-displacement": "Haiti Carrefour displacement",
  "south-sudan-famine": "South Sudan famine threat",
  "us-china-chip-curbs": "US China chip curbs",
  "hormuz-mines": "Strait of Hormuz mines",
  "sant-boi-deaths": "Sant Boi apartment fire",
  "anzali-deaths": "Anzali carrier sinking",
  "jharkhand-deaths": "Jharkhand tanker crash",
  "stafford-deaths": "Stafford township shootings",
  "bannu-deaths": "Bannu street bombing",
  "ford-deaths": "Ford vehicle recall",
  "kyiv-deaths": "Kyiv drone attack",
  "radio-caracol-deaths": "Cali radio bombing",
  "nepal-flood": "Nepal flood toll",
  "sylhet-deaths": "Sylhet mall fire",
  "papua-unrest": "Papua riot toll",
  "fort-hood-execution": "Fort Hood execution",
  "world-migration-report-2026": "IOM migration report",
  "atalaya-deaths": "Atalaya bus crash",
  "kebemer-deaths": "Kebemer boat sinking",
  "maradun-deaths": "Maradun bandit raid",
  "van-province-deaths": "Van minibus crash",
  "santa-rosa-deaths": "Santa Rosa base strike",
  "trakia-deaths": "Trakia motorway crash",
  "kandal-deaths": "Kandal school bus",
  "british-columbia-deaths": "Bella Coola bear attack",
  "shabaab-deaths": "Mandera Shabaab ambush",
  "el-salvador-deaths": "Haiti gang operation",
  "united-states-deaths": "FDA GLP-1 order",
  "egyptian-deaths": "Cairo ring road fire",
  "malta-deaths": "Ibiza tanker sinking",
  "toba-tek-singh-deaths": "Toba Tek Singh crash",
  "beirut-deaths": "Beirut driver shootout",
  "british-deaths": "DWP cyberattack",
  "israel-golan-peacekeepers": "Nepali peacekeepers killed",
};

export function storedTitle(slug) {
  return STORED_TITLES[String(slug ?? "")] ?? "";
}

export async function applyStoredTitles(client) {
  let updated = 0;
  for (const [slug, title] of Object.entries(STORED_TITLES)) {
    const report = await client.query(
      `update reports set title = $2, tab_label = $2, updated_at = now()
       where slug = $1 and coalesce(span, 'regular') <> 'redirect' and title is distinct from $2`,
      [slug, title],
    );
    const finding = await client.query(
      `update interest_findings set topic = $2 where report_slug = $1 and topic is distinct from $2`,
      [slug, title],
    );
    await client.query(`update topic_trends set label = $2 where report_slug = $1 and label is distinct from $2`, [slug, title]);
    updated += (report.rowCount ?? 0) + (finding.rowCount ?? 0);
  }
  const target = await client.query(`select 1 from reports where slug = 'congo-ebola-ceasefire'`);
  if (target.rowCount) {
    await client.query(
      `insert into topic_redirects (old_slug, new_slug)
       values ('ebola-drc', 'congo-ebola-ceasefire')
       on conflict (old_slug) do update set new_slug = excluded.new_slug, recorded_at = now()`,
    );
    await client.query(
      `update reports set span = 'redirect', priority = 1, title = 'Congo Ebola truce', tab_label = 'Congo Ebola truce'
       where slug = 'ebola-drc' and slug <> 'congo-ebola-ceasefire'`,
    );
    await client.query(
      `update interest_findings set topic = 'Congo Ebola truce' where report_slug = 'ebola-drc' and topic is distinct from 'Congo Ebola truce'`,
    );
  }
  return updated;
}
