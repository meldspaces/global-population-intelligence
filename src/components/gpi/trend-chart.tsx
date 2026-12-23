import { useEffect, useMemo, useState } from "react";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  axisDomain,
  axisTitle,
  baseKey,
  buildChartRows,
  groupAxes,
  lineKey,
  linePaint,
  rawKey,
  sideLabel,
  tipText,
  type AxisGroup,
  type ScaleMode,
} from "@/lib/gpi/chart-scale";
import {
  countryByCode,
  formatAxis,
  indicatorByCode,
  pairedYears,
  pearson,
  ranking,
  scatterPoints,
  SERIES,
  valueAt,
  type ChartMode,
  type Indicator,
} from "@/lib/gpi/model";

export type TrendChartProps = {
  mode: ChartMode;
  code: string;
  compare: string | null;
  compares?: string[];
  scale?: ScaleMode;
  year: number;
  focus: string;
  pins: string[];
  log: boolean;
  onSelect: (iso3: string) => void;
};

type Ink = { ink: string; copper: string; muted: string; line: string; surface: string };

function useInk(): Ink {
  const [ink, setInk] = useState<Ink>({
    ink: "#1c1915",
    copper: "#b4532a",
    muted: "#6f675e",
    line: "#e4dcd0",
    surface: "#fbf8f2",
  });
  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    const read = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
    setInk({
      ink: read("--color-ink", "#1c1915"),
      copper: read("--color-copper", "#b4532a"),
      muted: read("--color-muted", "#6f675e"),
      line: read("--color-line", "#e4dcd0"),
      surface: read("--color-surface", "#fbf8f2"),
    });
  }, []);
  return ink;
}

function specOf(code: string) {
  const indicator = indicatorByCode(code);
  return {
    code,
    short: indicator.short,
    unit: indicator.unit,
    decimals: indicator.decimals,
    diverging: indicator.scale === "diverging",
  };
}

function SeriesTip({
  active,
  payload,
  label,
  scale,
  names,
}: {
  active?: boolean;
  payload?: { dataKey?: string | number; name?: string; value?: number | string | null; payload?: Record<string, number | string | null> }[];
  label?: string | number;
  scale: ScaleMode;
  names: Record<string, string>;
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload ?? {};
  return (
    <div className="chart-tip">
      <p>{label}</p>
      {payload.map((item) => {
        const key = String(item.dataKey ?? "");
        if (key.endsWith("__raw") || key.endsWith("__base") || key === "year") return null;
        const seriesCode = key.includes("|") ? key.split("|")[1] : "";
        const rawValue = row[rawKey(key)];
        const plotted = typeof item.value === "number" ? item.value : typeof row[key] === "number" ? Number(row[key]) : null;
        const raw = typeof rawValue === "number" ? rawValue : scale === "raw" && typeof item.value === "number" ? item.value : null;
        const base = typeof row[baseKey(key)] === "number" ? Number(row[baseKey(key)]) : null;
        let text = `${item.name ?? names[key] ?? key}: No available data`;
        if (seriesCode) {
          try {
            text = tipText({
              name: String(item.name ?? names[key] ?? key),
              raw,
              plotted,
              scale,
              spec: specOf(seriesCode),
              baseYear: base,
            });
          } catch {
            text = `${item.name ?? key}: No available data`;
          }
        }
        return (
          <p key={key} data-series={seriesCode} data-raw={raw ?? ""}>
            {text}
          </p>
        );
      })}
    </div>
  );
}

function ScatterTip({
  active,
  payload,
  xCode,
  yCode,
}: {
  active?: boolean;
  payload?: { payload?: { name?: string; x?: number; y?: number } }[];
  xCode: string;
  yCode: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  const x = indicatorByCode(xCode);
  const y = indicatorByCode(yCode);
  return (
    <div className="chart-tip">
      <p>{point.name}</p>
      <p>
        {x.short}: {typeof point.x === "number" ? tipText({ name: x.short, raw: point.x, plotted: point.x, scale: "raw", spec: specOf(xCode) }).split(": ")[1] : "No available data"}
      </p>
      <p>
        {y.short}: {typeof point.y === "number" ? tipText({ name: y.short, raw: point.y, plotted: point.y, scale: "raw", spec: specOf(yCode) }).split(": ")[1] : "No available data"}
      </p>
    </div>
  );
}

function axisTick(indicator: Indicator) {
  return (value: number) => formatAxis(Number(value), indicator);
}

function isoFromClick(entry: unknown): string | null {
  if (!entry || typeof entry !== "object") return null;
  const record = entry as { iso3?: string; payload?: { iso3?: string } };
  return record.iso3 ?? record.payload?.iso3 ?? null;
}

function yearsFor(codes: string[], isos: string[]): number[] {
  const years = new Set<number>();
  for (const code of codes) {
    for (const iso of isos) {
      const spanStart = 1930;
      for (let year = spanStart; year <= 2026; year += 1) {
        if (valueAt(code, iso, year) != null) years.add(year);
      }
    }
  }
  return [...years].sort((a, b) => a - b);
}

function valuesFor(codes: string[], isos: string[]): number[] {
  const values: number[] = [];
  for (const code of codes) {
    for (const iso of isos) {
      for (let year = 1930; year <= 2026; year += 1) {
        const value = valueAt(code, iso, year);
        if (value != null) values.push(value);
      }
    }
  }
  return values;
}

export function TrendChart(props: TrendChartProps) {
  const ink = useInk();
  const indicator = indicatorByCode(props.code);
  const compare = props.compare ? indicatorByCode(props.compare) : null;
  const focusName = countryByCode(props.focus)?.name ?? props.focus;
  const scale: ScaleMode = props.scale === "index" || props.scale === "change" ? props.scale : "raw";
  const isos = useMemo(() => {
    const list = [props.focus, ...props.pins.filter((iso) => iso !== props.focus)];
    return list.filter(Boolean).slice(0, 5);
  }, [props.focus, props.pins]);

  const extras = (props.compares ?? (props.compare ? [props.compare] : [])).filter((code) => code !== props.code).slice(0, 4);
  const codes = [props.code, ...extras];
  const specs = codes.map((code) => ({
    ...specOf(code),
    values: valuesFor([code], isos),
  }));
  const groups = useMemo(() => groupAxes(specs), [codes.join(","), isos.join(",")]);
  const rows = useMemo(
    () =>
      buildChartRows({
        years: yearsFor(codes, isos),
        isos,
        codes,
        scale,
        read: valueAt,
      }),
    [codes.join(","), isos.join(","), scale],
  );
  const scatter = useMemo(
    () => (compare ? scatterPoints(props.code, compare.code, props.year) : []),
    [compare, props.code, props.year],
  );
  const bars = useMemo(() => {
    const ranked = ranking(props.code, props.year);
    if (isos.length > 1) return ranked.filter((row) => isos.includes(row.iso3));
    return ranked.slice(0, 12);
  }, [props.code, props.year, isos]);
  const cross = useMemo(() => (compare ? pearson(scatter) : null), [compare, scatter]);
  const within = useMemo(
    () => (compare ? pearson(pairedYears(props.focus, props.code, compare.code)) : null),
    [compare, props.code, props.focus],
  );

  const tooltipStyle = {
    background: ink.surface,
    border: `1px solid ${ink.line}`,
    borderRadius: 8,
    fontSize: 13,
    color: ink.ink,
  };
  const tick = { fill: ink.muted, fontSize: 12 };
  const names: Record<string, string> = {};
  for (const code of codes) {
    for (const iso of isos) {
      names[lineKey(iso, code)] = `${countryByCode(iso)?.name ?? iso} · ${indicatorByCode(code).short}`;
    }
  }

  function domainFor(group: AxisGroup) {
    return axisDomain(valuesFor(group.codes, isos), { diverging: group.diverging, log: props.log && scale === "raw" });
  }
  const logNotes =
    props.log && scale === "raw"
      ? groups
          .filter((group) => domainFor(group).logBlocked)
          .map((group) => `${axisTitle(group)} stays linear because a value is zero or negative.`)
      : [];

  function linesFor(groupCodes: string[], axisId?: string) {
    return groupCodes.flatMap((code) => {
      const seriesIndex = codes.indexOf(code);
      return isos.map((iso) => {
        const countryIndex = isos.indexOf(iso);
        const paint = linePaint(countryIndex, seriesIndex, SERIES);
        const side = axisId ? sideLabel(groups.findIndex((group) => group.codes.includes(code)), groups.length) : null;
        const name = `${names[lineKey(iso, code)]}${side ? ` (${side})` : ""}`;
        return (
          <Line
            key={lineKey(iso, code)}
            {...(axisId ? { yAxisId: axisId } : {})}
            type="monotone"
            dataKey={lineKey(iso, code)}
            name={name}
            stroke={paint.color}
            strokeDasharray={paint.dash}
            strokeWidth={iso === props.focus ? 2.4 : 1.5}
            dot={false}
            connectNulls={false}
          />
        );
      });
    });
  }

  let body = <p className="chart-empty">No observations for this selection.</p>;
  const trendMode = props.mode === "trend" || props.mode === "area" || props.mode === "overlay";

  if (props.mode === "scatter" && compare && scatter.length) {
    body = (
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 12, right: 12, left: 8, bottom: 8 }}>
          <CartesianGrid stroke={ink.line} />
          <XAxis type="number" dataKey="x" name={indicator.short} tick={tick} tickFormatter={axisTick(indicator)} label={{ value: axisTitle({ id: "x", unit: indicator.unit, codes: [indicator.code], shorts: [indicator.short], diverging: indicator.scale === "diverging" }), position: "insideBottom", offset: -2 }} />
          <YAxis type="number" dataKey="y" name={compare.short} tick={tick} width={64} tickFormatter={axisTick(compare)} label={{ value: axisTitle({ id: "y", unit: compare.unit, codes: [compare.code], shorts: [compare.short], diverging: compare.scale === "diverging" }), angle: -90, position: "insideLeft" }} />
          <Tooltip cursor={{ strokeDasharray: "3 3" }} content={<ScatterTip xCode={props.code} yCode={compare.code} />} />
          <Scatter
            data={isos.length > 1 ? scatter.filter((point) => !isos.includes(point.iso3)) : scatter}
            fill={isos.length > 1 ? ink.muted : ink.copper}
            onClick={(entry) => {
              const iso = isoFromClick(entry);
              if (iso) props.onSelect(iso);
            }}
          />
          {isos.length > 1 && (
            <Scatter
              data={scatter.filter((point) => isos.includes(point.iso3))}
              fill={ink.copper}
              onClick={(entry) => {
                const iso = isoFromClick(entry);
                if (iso) props.onSelect(iso);
              }}
            />
          )}
        </ScatterChart>
      </ResponsiveContainer>
    );
  } else if (props.mode === "bars" && bars.length) {
    body = (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={bars} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid stroke={ink.line} horizontal={false} />
          <XAxis type="number" tick={tick} tickFormatter={axisTick(indicator)} scale={props.log ? "log" : "auto"} domain={props.log ? ["auto", "auto"] : [0, "auto"]} />
          <YAxis type="category" dataKey="name" width={128} tick={tick} />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const value = typeof payload[0]?.value === "number" ? payload[0].value : null;
              return (
                <div className="chart-tip">
                  <p>{label}</p>
                  <p>{tipText({ name: indicator.short, raw: value, plotted: value, scale: "raw", spec: specOf(props.code) })}</p>
                </div>
              );
            }}
          />
          <Bar
            dataKey="value"
            radius={[0, 4, 4, 0]}
            onClick={(entry) => {
              const iso = isoFromClick(entry);
              if (iso) props.onSelect(iso);
            }}
          >
            {bars.map((row) => {
              const high = Math.max(...bars.map((item) => item.value));
              const low = Math.min(...bars.map((item) => item.value));
              const comparing = isos.length > 1 && high !== low;
              const fill = comparing && row.value === high ? ink.copper : comparing && row.value === low ? "#3e5c73" : row.iso3 === props.focus ? ink.copper : ink.ink;
              return <Cell key={row.iso3} fill={fill} cursor="pointer" />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  } else if (trendMode && rows.length) {
    if (scale !== "raw") {
      body = (
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rows} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={ink.line} vertical={false} />
            <XAxis dataKey="year" tick={tick} minTickGap={28} />
            <YAxis tick={tick} width={56} tickFormatter={(value) => `${Math.round(Number(value))}`} />
            <Tooltip content={<SeriesTip scale={scale} names={names} />} />
            <Legend />
            <ReferenceLine x={props.year} stroke={ink.copper} strokeDasharray="3 3" />
            {linesFor(codes)}
          </ComposedChart>
        </ResponsiveContainer>
      );
    } else if (groups.length <= 1) {
      const group = groups[0];
      const domain = group ? domainFor(group) : axisDomain(valuesFor(codes, isos), { log: props.log });
      const tickIndicator = indicatorByCode(group?.codes[0] ?? props.code);
      body = (
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rows} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={ink.line} vertical={false} />
            <XAxis dataKey="year" tick={tick} minTickGap={28} />
            <YAxis
              tick={tick}
              width={72}
              tickFormatter={axisTick(tickIndicator)}
              scale={domain.log ? "log" : "auto"}
              domain={domain.domain}
            />
            <Tooltip content={<SeriesTip scale="raw" names={names} />} />
            <Legend />
            <ReferenceLine x={props.year} stroke={ink.copper} strokeDasharray="3 3" />
            {props.mode === "area" && codes.length === 1
              ? isos.map((iso) => {
                  const paint = linePaint(isos.indexOf(iso), 0, SERIES);
                  return (
                    <Area
                      key={iso}
                      type="monotone"
                      dataKey={lineKey(iso, props.code)}
                      name={names[lineKey(iso, props.code)]}
                      stroke={paint.color}
                      fill={paint.color}
                      fillOpacity={0.18}
                      strokeWidth={iso === props.focus ? 2.4 : 1.6}
                      connectNulls={false}
                    />
                  );
                })
              : linesFor(codes)}
          </ComposedChart>
        </ResponsiveContainer>
      );
    } else if (groups.length === 2) {
      const left = domainFor(groups[0]);
      const right = domainFor(groups[1]);
      const leftIndicator = indicatorByCode(groups[0].codes[0]);
      const rightIndicator = indicatorByCode(groups[1].codes[0]);
      body = (
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rows} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={ink.line} vertical={false} />
            <XAxis dataKey="year" tick={tick} minTickGap={28} />
            <YAxis
              yAxisId="left"
              tick={tick}
              width={72}
              tickFormatter={axisTick(leftIndicator)}
              scale={left.log ? "log" : "auto"}
              domain={left.domain}
              label={{ value: axisTitle(groups[0]), angle: -90, position: "insideLeft" }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={tick}
              width={72}
              tickFormatter={axisTick(rightIndicator)}
              scale={right.log ? "log" : "auto"}
              domain={right.domain}
              label={{ value: axisTitle(groups[1]), angle: 90, position: "insideRight" }}
            />
            <Tooltip content={<SeriesTip scale="raw" names={names} />} />
            <Legend />
            <ReferenceLine x={props.year} yAxisId="left" stroke={ink.copper} strokeDasharray="3 3" />
            {linesFor(groups[0].codes, "left")}
            {linesFor(groups[1].codes, "right")}
          </ComposedChart>
        </ResponsiveContainer>
      );
    } else {
      body = (
        <div className="chart-slices">
          {groups.map((group) => {
            const domain = domainFor(group);
            const tickIndicator = indicatorByCode(group.codes[0]);
            return (
              <div className="chart-slice" key={group.id}>
                <p className="fine chart-axis-title">{axisTitle(group)}</p>
                <div className="chart-slice-frame">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke={ink.line} vertical={false} />
                      <XAxis dataKey="year" tick={tick} minTickGap={28} />
                      <YAxis
                        tick={tick}
                        width={72}
                        tickFormatter={axisTick(tickIndicator)}
                        scale={domain.log ? "log" : "auto"}
                        domain={domain.domain}
                      />
                      <Tooltip content={<SeriesTip scale="raw" names={names} />} />
                      <Legend />
                      <ReferenceLine x={props.year} stroke={ink.copper} strokeDasharray="3 3" />
                      {linesFor(group.codes)}
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            );
          })}
        </div>
      );
    }
  }

  const correlation =
    props.mode === "scatter" && compare
      ? cross
        ? `Across countries in ${props.year}: r = ${cross.r.toFixed(2)} (n = ${cross.n}). A cross-section, not a cause.`
        : `Not enough paired countries in ${props.year} to estimate a correlation.`
      : props.mode === "overlay" && compare
        ? within
          ? `Within ${focusName} over time: r = ${within.r.toFixed(2)} (n = ${within.n}). Still not a cause.`
          : `Not enough overlapping years for ${focusName} to estimate a correlation.`
        : null;

  const scaleNote =
    scale === "index"
      ? "Indexed 0–100 within each line. The tooltip shows the published value first."
      : scale === "change"
        ? "Change from the first year on each line. The tooltip shows the published value first."
        : groups.length === 2
          ? `Left axis: ${axisTitle(groups[0])}. Right axis: ${axisTitle(groups[1])}.`
          : groups.length > 2
            ? "Each panel has its own scale. A third unit is not drawn on another series' axis."
            : groups.length === 1
              ? `One scale for the selected lines. Ticks show ${groups[0].unit}.`
              : null;

  return (
    <div className={groups.length > 2 && scale === "raw" && trendMode ? "chart-stack is-stacked" : "chart-stack"}>
      {scale !== "raw" && <p className="fine chart-scale-note">{scaleNote}</p>}
      <div className={groups.length > 2 && scale === "raw" && trendMode ? "chart-frame is-stacked" : "chart-frame"}>{body}</div>
      {correlation && <p className="fine">{correlation}</p>}
      {scale === "raw" && scaleNote ? <p className="fine">{scaleNote}</p> : null}
      {logNotes.map((note) => (
        <p className="fine" key={note}>
          {note}
        </p>
      ))}
      {props.mode === "bars" && extras.length ? <p className="fine">Rank uses {indicator.short}. Other selected series stay on the trend chart.</p> : null}
      {props.mode === "scatter" && extras.length > 1 ? (
        <p className="fine">
          Scatter compares {indicator.short} with {compare?.short}. Other selected series stay on the trend chart.
        </p>
      ) : null}
      <ul className="citation-list">
        {codes.map((code) => {
          const item = indicatorByCode(code);
          return (
            <li key={code}>
              <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                {item.source}
              </a>
              <span>
                {item.name}. {item.citation}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
