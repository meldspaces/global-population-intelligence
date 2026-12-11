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
  countryByCode,
  dualSeriesRows,
  multiSeriesRows,
  formatAxis,
  formatWithUnit,
  indicatorByCode,
  overlayRows,
  pairedYears,
  pearson,
  ranking,
  scatterPoints,
  SERIES,
  trendRows,
  type ChartMode,
  type Indicator,
} from "@/lib/gpi/model";

export type TrendChartProps = {
  mode: ChartMode;
  code: string;
  compare: string | null;
  compares?: string[];
  scale?: "raw" | "index" | "change";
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

function SeriesTip({
  active,
  payload,
  label,
  code,
}: {
  active?: boolean;
  payload?: { dataKey?: string | number; name?: string; value?: number | string | null }[];
  label?: string | number;
  code?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <p>{label}</p>
      {payload.map((item) => {
        const key = String(item.dataKey ?? "");
        const seriesCode = key.includes("|") ? key.split("|")[1] : code ?? "";
        const value = typeof item.value === "number" ? item.value : null;
        let text = "No available data";
        if (value !== null) {
          try {
            text = seriesCode ? formatWithUnit(value, indicatorByCode(seriesCode)) : String(value);
          } catch {
            text = String(value);
          }
        }
        return (
          <p key={key}>
            {item.name}: {text}
          </p>
        );
      })}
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

export function TrendChart(props: TrendChartProps) {
  const ink = useInk();
  const indicator = indicatorByCode(props.code);
  const compare = props.compare ? indicatorByCode(props.compare) : null;
  const focusName = countryByCode(props.focus)?.name ?? props.focus;
  const isos = useMemo(() => {
    const list = [props.focus, ...props.pins.filter((iso) => iso !== props.focus)];
    return list.slice(0, 5);
  }, [props.focus, props.pins]);

  const extras = (props.compares ?? (props.compare ? [props.compare] : [])).filter((code) => code !== props.code).slice(0, 4);
  const codes = [props.code, ...extras];
  const mixed = new Set(codes.map((code) => indicatorByCode(code).unit)).size > 1;
  const displayScale = props.scale === "change" ? "change" : props.scale === "index" || (mixed && extras.length > 0) ? "index" : "raw";
  const multi = useMemo(
    () => (extras.length ? multiSeriesRows(codes, isos, displayScale) : []),
    [extras.join(","), codes.join(","), isos, displayScale],
  );
  const trend = useMemo(() => trendRows(props.code, isos), [props.code, isos]);
  const dual = useMemo(
    () => (compare ? dualSeriesRows(props.code, compare.code, isos) : []),
    [compare, props.code, isos],
  );
  const paired = Boolean(compare) && (props.mode === "trend" || props.mode === "area" || props.mode === "overlay");
  const overlay = useMemo(
    () => (compare ? overlayRows(props.focus, props.code, compare.code) : []),
    [compare, props.code, props.focus],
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

  let body = <p className="chart-empty">No observations for this selection.</p>;

  if (extras.length > 1 || (extras.length === 1 && displayScale !== "raw")) {
    const suffix = displayScale === "index" ? "index" : displayScale === "change" ? "% change" : indicator.unit;
    body = (
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={multi} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={ink.line} vertical={false} />
          <XAxis dataKey="year" tick={tick} minTickGap={28} />
          <YAxis tick={tick} width={56} tickFormatter={(value) => (displayScale === "raw" ? formatAxis(Number(value), indicator) : `${Math.round(Number(value))}`)} />
          <Tooltip content={<SeriesTip />} />
          <Legend />
          <ReferenceLine x={props.year} stroke={ink.copper} strokeDasharray="3 3" />
          {codes.flatMap((code, seriesIndex) =>
            isos.map((iso) => {
              const place = countryByCode(iso)?.name ?? iso;
              const name = indicatorByCode(code).short;
              return (
                <Line
                  key={`${iso}|${code}`}
                  type="monotone"
                  dataKey={`${iso}|${code}`}
                  name={`${place} · ${name}`}
                  stroke={SERIES[(seriesIndex + isos.indexOf(iso)) % SERIES.length]}
                  strokeDasharray={["", "6 4", "2 2", "8 3", "1 3"][seriesIndex] || ""}
                  strokeWidth={iso === props.focus ? 2.4 : 1.5}
                  dot={false}
                  connectNulls={false}
                />
              );
            }),
          )}
        </ComposedChart>
      </ResponsiveContainer>
    );
    if (displayScale !== "raw") {
      body = (
        <>
          <p className="fine chart-scale-note">{suffix === "index" ? "Indexed 0–100 within each line" : "Change from the first year on each line"}</p>
          {body}
        </>
      );
    }
  } else if (paired && compare && dual.length) {
    body = (
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={dual} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={ink.line} vertical={false} />
          <XAxis dataKey="year" tick={tick} minTickGap={28} />
          <YAxis yAxisId="left" tick={tick} width={72} tickFormatter={axisTick(indicator)} scale={props.log ? "log" : "auto"} domain={props.log ? ["auto", "auto"] : [0, "auto"]} />
          <YAxis yAxisId="right" orientation="right" tick={tick} width={64} tickFormatter={axisTick(compare)} scale={props.log ? "log" : "auto"} domain={["auto", "auto"]} />
          <Tooltip content={<SeriesTip />} />
          <Legend />
          <ReferenceLine x={props.year} yAxisId="left" stroke={ink.copper} strokeDasharray="3 3" />
          {isos.map((iso, index) => {
            const color = SERIES[index % SERIES.length];
            const place = countryByCode(iso)?.name ?? iso;
            return (
              <Line
                key={`${iso}-left`}
                yAxisId="left"
                type="monotone"
                dataKey={`${iso}|${indicator.code}`}
                name={`${place} · ${indicator.short}`}
                stroke={color}
                strokeWidth={iso === props.focus ? 2.4 : 1.6}
                dot={false}
                connectNulls={false}
              />
            );
          })}
          {isos.map((iso, index) => {
            const color = SERIES[index % SERIES.length];
            const place = countryByCode(iso)?.name ?? iso;
            return (
              <Line
                key={`${iso}-right`}
                yAxisId="right"
                type="monotone"
                dataKey={`${iso}|${compare.code}`}
                name={`${place} · ${compare.short}`}
                stroke={color}
                strokeDasharray="5 4"
                strokeWidth={iso === props.focus ? 2.2 : 1.5}
                dot={false}
                connectNulls={false}
              />
            );
          })}
        </ComposedChart>
      </ResponsiveContainer>
    );
  } else if ((props.mode === "trend" || props.mode === "area") && trend.length) {
    body = (
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={trend} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={ink.line} vertical={false} />
          <XAxis dataKey="year" tick={tick} minTickGap={28} />
          <YAxis
            tick={tick}
            width={72}
            tickFormatter={axisTick(indicator)}
            scale={props.log ? "log" : "auto"}
            domain={props.log || indicator.scale === "diverging" ? ["auto", "auto"] : [0, "auto"]}
          />
          <Tooltip content={<SeriesTip code={props.code} />} />
          <Legend />
          <ReferenceLine x={props.year} stroke={ink.copper} strokeDasharray="3 3" />
          {isos.map((iso, index) =>
            props.mode === "area" ? (
              <Area
                key={iso}
                type="monotone"
                dataKey={iso}
                name={`${countryByCode(iso)?.name ?? iso} · ${indicator.short}`}
                stroke={SERIES[index % SERIES.length]}
                fill={SERIES[index % SERIES.length]}
                fillOpacity={0.18}
                strokeWidth={iso === props.focus ? 2.4 : 1.6}
                connectNulls={false}
              />
            ) : (
              <Line
                key={iso}
                type="monotone"
                dataKey={iso}
                name={`${countryByCode(iso)?.name ?? iso} · ${indicator.short}`}
                stroke={SERIES[index % SERIES.length]}
                strokeWidth={iso === props.focus ? 2.4 : 1.6}
                dot={false}
                connectNulls={false}
              />
            ),
          )}
        </ComposedChart>
      </ResponsiveContainer>
    );
  } else if (props.mode === "overlay" && compare && overlay.length) {
    body = (
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={overlay} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={ink.line} vertical={false} />
          <XAxis dataKey="year" tick={tick} minTickGap={28} />
          <YAxis yAxisId="left" tick={tick} width={72} tickFormatter={axisTick(indicator)} />
          <YAxis yAxisId="right" orientation="right" tick={tick} width={64} tickFormatter={compare ? axisTick(compare) : undefined} />
          <Tooltip content={<SeriesTip code={props.code} />} />
          <Legend />
          <ReferenceLine x={props.year} yAxisId="left" stroke={ink.copper} strokeDasharray="3 3" />
          <Line yAxisId="left" type="monotone" dataKey="left" name={indicator.short} stroke={ink.ink} dot={false} strokeWidth={2.2} connectNulls={false} />
          <Line yAxisId="right" type="monotone" dataKey="right" name={compare.short} stroke={ink.copper} dot={false} strokeWidth={2.2} connectNulls={false} />
        </ComposedChart>
      </ResponsiveContainer>
    );
  } else if (props.mode === "scatter" && compare && scatter.length) {
    body = (
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={ink.line} />
          <XAxis type="number" dataKey="x" name={indicator.short} tick={tick} />
          <YAxis type="number" dataKey="y" name={compare.short} tick={tick} width={56} />
          <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={tooltipStyle} />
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
          <Tooltip content={<SeriesTip code={props.code} />} />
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

  return (
    <div className="chart-stack">
      <div className="chart-frame">{body}</div>
      {correlation && <p className="fine">{correlation}</p>}
      {paired && compare ? (
        <p className="fine">
          Left axis: {indicator.short} ({indicator.unit}). Right axis: {compare.short} ({compare.unit}). Dashed lines are the compared series.
        </p>
      ) : isos.length > 1 && (props.mode === "trend" || props.mode === "area" || props.mode === "bars") ? (
        <p className="fine">One scale for every pinned country. Ticks show {indicator.unit}.</p>
      ) : null}
      <ul className="citation-list">
        <li>
          <a href={indicator.sourceUrl} target="_blank" rel="noreferrer">
            {indicator.source}
          </a>
          <span>
            {indicator.name}. {indicator.citation}
          </span>
        </li>
        {compare ? (
          <li>
            <a href={compare.sourceUrl} target="_blank" rel="noreferrer">
              {compare.source}
            </a>
            <span>
              {compare.name}. {compare.citation}
            </span>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
