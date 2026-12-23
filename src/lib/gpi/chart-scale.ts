/** Axis groups, domains, scaled rows, and tooltip text for the trend chart. */

export type ScaleMode = "raw" | "index" | "change";

export type SeriesSpec = {
  code: string;
  short: string;
  unit: string;
  decimals: number;
  diverging: boolean;
};

export type AxisGroup = {
  id: string;
  unit: string;
  codes: string[];
  shorts: string[];
  diverging: boolean;
};

export type ChartRow = Record<string, number | string | null> & { year: number };

export const LINE_DASH = ["", "7 4", "2 3", "8 3 2 3", "1 4"];

const MISSING = "No available data";

export function finiteValues(values: Array<number | null | undefined>): number[] {
  return values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
}

export function seriesMagnitude(values: Array<number | null | undefined>): number {
  const nums = finiteValues(values);
  if (!nums.length) return 0;
  return Math.max(...nums.map((value) => Math.abs(value)));
}

export function comparableMagnitude(left: number, right: number, ratio = 10): boolean {
  if (left === 0 && right === 0) return true;
  if (left === 0 || right === 0) return false;
  const high = Math.max(left, right);
  const low = Math.min(left, right);
  return high / low < ratio;
}

/** Same unit and magnitude within about 10x share an axis. Otherwise each series keeps its own scale. */
export function groupAxes(
  series: Array<SeriesSpec & { values: Array<number | null | undefined> }>,
  ratio = 10,
): AxisGroup[] {
  const groups: Array<AxisGroup & { magnitude: number }> = [];
  for (const item of series) {
    const magnitude = seriesMagnitude(item.values);
    const match = groups.find(
      (group) => group.unit === item.unit && comparableMagnitude(group.magnitude, magnitude, ratio),
    );
    if (match) {
      match.codes.push(item.code);
      match.shorts.push(item.short);
      match.magnitude = Math.max(match.magnitude, magnitude);
      match.diverging = match.diverging || item.diverging;
      continue;
    }
    groups.push({
      id: `axis-${groups.length}`,
      unit: item.unit,
      codes: [item.code],
      shorts: [item.short],
      diverging: item.diverging,
      magnitude,
    });
  }
  return groups.map(({ magnitude: _magnitude, ...group }) => group);
}

export function axisDomain(
  values: Array<number | null | undefined>,
  options: { diverging?: boolean; log?: boolean } = {},
): { domain: [number, number]; log: boolean; logBlocked: boolean; tight: boolean } {
  const nums = finiteValues(values);
  if (!nums.length) return { domain: [0, 1], log: false, logBlocked: Boolean(options.log), tight: false };
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const logBlocked = Boolean(options.log) && nums.some((value) => value <= 0);
  const useLog = Boolean(options.log) && !logBlocked;
  if (useLog) {
    const low = Math.min(...nums.filter((value) => value > 0));
    return { domain: [low, max], log: true, logBlocked: false, tight: false };
  }
  const diverging = Boolean(options.diverging) || min < 0;
  if (diverging) {
    const low = Math.min(0, min);
    const high = Math.max(0, max);
    const pad = (high - low) * 0.04 || 1;
    return { domain: [low - (min < 0 ? pad : 0), high + pad], log: false, logBlocked, tight: false };
  }
  const span = max - min;
  const tight = min > 0 && max > 0 && min / max >= 0.45 && span / max < 0.7;
  if (tight) {
    const pad = span * 0.12 || max * 0.05;
    return { domain: [Math.max(0, min - pad), max + pad], log: false, logBlocked, tight: true };
  }
  const pad = max * 0.04 || 1;
  return { domain: [0, max + pad], log: false, logBlocked, tight: false };
}

export function lineKey(iso: string, code: string): string {
  return `${iso}|${code}`;
}

export function rawKey(key: string): string {
  return `${key}__raw`;
}

export function baseKey(key: string): string {
  return `${key}__base`;
}

function indexLine(values: Array<number | null>): Array<number | null> {
  const nums = finiteValues(values);
  if (!nums.length) return values;
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const span = max - min || 1;
  return values.map((value) => (value == null ? null : ((value - min) / span) * 100));
}

function changeLine(values: Array<number | null>): { plotted: Array<number | null>; baseYearIndex: number | null; base: number | null } {
  const first = values.findIndex((value) => value != null && Number.isFinite(value));
  if (first < 0) return { plotted: values.map(() => null), baseYearIndex: null, base: null };
  const base = values[first] as number;
  if (!base) return { plotted: values.map(() => null), baseYearIndex: first, base };
  return {
    plotted: values.map((value) => (value == null ? null : ((value - base) / Math.abs(base)) * 100)),
    baseYearIndex: first,
    base,
  };
}

export function buildChartRows(options: {
  years: number[];
  isos: string[];
  codes: string[];
  scale: ScaleMode;
  read: (code: string, iso: string, year: number) => number | null;
}): ChartRow[] {
  const years = [...options.years].sort((a, b) => a - b);
  const keys = options.codes.flatMap((code) => options.isos.map((iso) => lineKey(iso, code)));
  const raw: Record<string, Array<number | null>> = {};
  for (const code of options.codes) {
    for (const iso of options.isos) {
      raw[lineKey(iso, code)] = years.map((year) => options.read(code, iso, year));
    }
  }
  const plotted: Record<string, Array<number | null>> = {};
  const bases: Record<string, number | null> = {};
  for (const key of keys) {
    if (options.scale === "index") {
      plotted[key] = indexLine(raw[key]);
      bases[key] = null;
    } else if (options.scale === "change") {
      const changed = changeLine(raw[key]);
      plotted[key] = changed.plotted;
      bases[key] = changed.baseYearIndex == null ? null : years[changed.baseYearIndex];
    } else {
      plotted[key] = raw[key];
      bases[key] = null;
    }
  }
  return years.map((year, index) => {
    const row: ChartRow = { year };
    for (const key of keys) {
      row[key] = plotted[key][index];
      row[rawKey(key)] = raw[key][index];
      row[baseKey(key)] = bases[key];
    }
    return row;
  });
}

export function formatPlain(value: number, decimals: number): string {
  return Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatRawValue(value: number, spec: Pick<SeriesSpec, "code" | "unit" | "decimals" | "diverging">): string {
  const body = formatPlain(value, spec.decimals);
  if (spec.code === "gdp_per_capita") return value < 0 ? `−$${body}` : `$${body}`;
  const signed = value < 0 ? `−${body}` : spec.diverging && value > 0 ? `+${body}` : body;
  return spec.unit ? `${signed} ${spec.unit}` : signed;
}

export function tipText(options: {
  name: string;
  raw: number | null;
  plotted: number | null;
  scale: ScaleMode;
  spec: Pick<SeriesSpec, "code" | "unit" | "decimals" | "diverging">;
  baseYear?: number | null;
}): string {
  if (options.raw == null || !Number.isFinite(options.raw)) return `${options.name}: ${MISSING}`;
  const real = formatRawValue(options.raw, options.spec);
  if (options.scale === "index") {
    if (options.plotted == null || !Number.isFinite(options.plotted)) return `${options.name}: ${real}`;
    return `${options.name}: ${real} · index ${options.plotted.toFixed(1)}`;
  }
  if (options.scale === "change") {
    if (options.plotted == null || !Number.isFinite(options.plotted)) return `${options.name}: ${real}`;
    const sign = options.plotted > 0 ? "+" : options.plotted < 0 ? "−" : "";
    const base = options.baseYear != null ? ` vs ${options.baseYear}` : "";
    return `${options.name}: ${real} · ${sign}${Math.abs(options.plotted).toFixed(1)}%${base}`;
  }
  return `${options.name}: ${real}`;
}

export function linePaint(countryIndex: number, seriesIndex: number, colors: string[]): { color: string; dash: string } {
  return {
    color: colors[countryIndex % colors.length],
    dash: LINE_DASH[seriesIndex % LINE_DASH.length],
  };
}

export function axisTitle(group: AxisGroup): string {
  const names = group.shorts.join(", ");
  return group.unit ? `${names} (${group.unit})` : names;
}

export function sideLabel(index: number, total: number): string | null {
  if (total !== 2) return null;
  return index === 0 ? "left" : "right";
}
