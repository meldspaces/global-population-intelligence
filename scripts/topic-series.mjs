// @ts-nocheck
/**
 * Which published series belong with a topic.
 * The first match wins. This is a fixed rule list, not a judgement made per request.
 */

const RULES = [
  { test: /fertil|ivf|birth treatment|birth rate/, series: ["fertility_rate", "population", "life_expectancy", "old_age_dependency", "median_age"] },
  { test: /old-age|dependency|aging|ageing|median age|population shrink/, series: ["old_age_dependency", "median_age", "fertility_rate", "population", "life_expectancy"] },
  { test: /migrant|migration|refugee|asylum|delimitation/, series: ["net_migration", "refugee_asylum", "refugee_origin", "population", "urban_population_share"] },
  { test: /earthquake/, series: ["earthquake_deaths", "disaster_deaths", "population"] },
  { test: /flood|disaster|\bmine\b|crash|explosion|cyclone|storm/, series: ["disaster_deaths", "earthquake_deaths", "population"] },
  { test: /conflict|battle|airstrike|war\b|gaza|ukrain|sudan|yemen|myanmar|strike/, series: ["conflict_deaths", "conflict_idps", "refugee_origin", "refugee_asylum", "population"] },
  { test: /dengue|measles|ebola|outbreak|epidemic/, series: ["life_expectancy", "population", "median_age"] },
  { test: /chip|semiconductor|high-tech|high technology/, series: ["high_tech_export_share", "gdp_per_capita", "population"] },
  { test: /cannabis|opioid|cocaine|amphetamine|drug use/, series: ["cannabis_prevalence", "opioid_prevalence", "cocaine_prevalence", "amphetamine_prevalence"] },
  { test: /urban|city/, series: ["urban_population_share", "population", "net_migration"] },
];

/**
 * @param {string} text
 * @returns {string[]}
 */
export function relevantSeries(text) {
  const source = String(text ?? "");
  for (const rule of RULES) {
    if (rule.test.test(source)) return rule.series.slice(0, 5);
  }
  return ["population", "life_expectancy", "median_age"];
}

/** Specific datasets named in a stored article, in the order they are found. */
const SOURCE_CUES = [
  { test: /migrant stock|international migrant|foreign-born|born in another country|diaspora/i, series: "migrant_stock_share" },
  { test: /old-age dependency|dependency ratio/i, series: "old_age_dependency" },
  { test: /net migration|temporary protected status|\btps\b/i, series: "net_migration" },
  { test: /fertility|birth rate|births per woman|\btfr\b/i, series: "fertility_rate" },
  { test: /battle death|armed conflict|airstrike|\bwar\b/i, series: "conflict_deaths" },
  { test: /internally displaced|\bidps?\b/i, series: "conflict_idps" },
  { test: /refugee|displaced|asylum/i, series: "refugee_origin" },
  { test: /temperature|el ni[nñ]o|record heat/i, series: "temperature_anomaly" },
  { test: /calorie|food insecurity|hunger/i, series: "calorie_supply" },
  { test: /earthquake/i, series: "earthquake_deaths" },
  { test: /flood|disaster|\bblasts?\b|explosion|explosives/i, series: "disaster_deaths" },
  { test: /ebola|outbreak|epidemic|life expectancy/i, series: "life_expectancy" },
  { test: /median age|aged 65|65 and older|people 65/i, series: "median_age" },
  { test: /homicide/i, series: "homicide_rate_per_100k" },
  { test: /urban/i, series: "urban_population_share" },
  { test: /cannabis/i, series: "cannabis_prevalence" },
  { test: /opioid/i, series: "opioid_prevalence" },
  { test: /cocaine/i, series: "cocaine_prevalence" },
  { test: /amphetamine/i, series: "amphetamine_prevalence" },
  { test: /high-tech|high technology|semiconductor|chip curb/i, series: "high_tech_export_share" },
  { test: /population/i, series: "population" },
];

/**
 * Charts for a topic, read from its stored articles.
 * A dataset named in an article wins. The fixed rule list is only the fallback.
 * @param {{ title?: string, summary?: string, excerpt?: string }[]} items
 * @returns {string[]}
 */
export function seriesFromSources(items) {
  const texts = (items ?? [])
    .map((item) => [item?.title, item?.summary, item?.excerpt].filter(Boolean).join(" "))
    .filter((text) => text.trim().length > 0);
  const found = [];
  for (const text of texts) {
    for (const cue of SOURCE_CUES) {
      if (cue.test.test(text) && !found.includes(cue.series)) found.push(cue.series);
    }
  }
  if (found.length) return found.slice(0, 5);
  return relevantSeries(texts.join(" "));
}
