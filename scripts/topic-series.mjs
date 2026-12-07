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
  { test: /conflict|battle|airstrike|war\b|gaza|ukrain|sudan|yemen|myanmar|strike/, series: ["conflict_deaths", "refugee_origin", "refugee_asylum", "population"] },
  { test: /dengue|measles|ebola|outbreak|epidemic/, series: ["life_expectancy", "population", "median_age"] },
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
