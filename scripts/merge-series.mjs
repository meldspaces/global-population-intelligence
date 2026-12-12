// @ts-nocheck
/** Append published cells that are not already stored. Never replaces a year. */

export function mergeAddedSeries(base, extra) {
  const series = { ...(base ?? {}) };
  for (const [code, byCountry] of Object.entries(extra ?? {})) {
    const dest = { ...(series[code] ?? {}) };
    for (const [iso, points] of Object.entries(byCountry ?? {})) {
      const have = new Map((dest[iso] ?? []).map((point) => [point[0], point]));
      for (const point of points ?? []) {
        if (!have.has(point[0])) have.set(point[0], point);
      }
      dest[iso] = [...have.values()].sort((a, b) => a[0] - b[0]);
    }
    series[code] = dest;
  }
  return series;
}
