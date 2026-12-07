import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { GeoJSONSource, Map as MlMap, Popup as MlPopup } from "maplibre-gl";
import worldJson from "@/lib/gpi/world-110m.json";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import {
  colorStats,
  countryByCode,
  formatWithUnit,
  indicatorByCode,
  MAP_OCEAN,
  NO_DATA,
  paintColor,
  ranking,
  type Indicator,
} from "@/lib/gpi/model";
import { heatColor, heatRows } from "@/lib/gpi/public-copy";

export const STATE_LAYERS: Record<string, string> = { USA: "US" };

export type MapPlace = {
  name: string;
  summary: string;
  topics: { slug: string; title: string; href: string }[];
};

export type MapViewProps = {
  code: string;
  year: number;
  focus: string;
  onSelect: (iso3: string) => void;
  activity?: { iso3: string; count: number; score?: number }[];
  asOf?: string | null;
  selected?: string[];
  fitTo?: string[];
  wide?: boolean;
  clickMode?: "preview" | "states";
  onMode?: (mode: "preview" | "states") => void;
  places?: Record<string, MapPlace>;
  features?: Array<{
    type: "Feature";
    properties: { iso3: string; name: string; color?: string; valueLabel?: string };
    geometry: { type: string; coordinates: unknown };
  }>;
};

type FeatureProps = {
  iso3: string;
  name: string;
  color: string;
  valueLabel: string;
};

type World = {
  type: "FeatureCollection";
  features: Array<{
    type: "Feature";
    properties: { iso3: string; name: string };
    geometry: { type: string; coordinates: unknown };
  }>;
};

const WORLD = worldJson as World;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "\u0026amp;";
      case "<":
        return "\u0026lt;";
      case ">":
        return "\u0026gt;";
      case '"':
        return "\u0026quot;";
      default:
        return "\u0026#39;";
    }
  });
}

const HIGHLIGHT = "#b4532a";

function pointsFor(iso3: string): Array<[number, number]> {
  const feature = WORLD.features.find((item) => item.properties.iso3 === iso3);
  if (!feature) return [];
  const points: Array<[number, number]> = [];
  const walk = (node: unknown) => {
    if (!Array.isArray(node) || node.length === 0) return;
    if (typeof node[0] === "number" && typeof node[1] === "number") {
      points.push([node[0] as number, node[1] as number]);
      return;
    }
    for (const child of node) walk(child);
  };
  walk(feature.geometry.coordinates);
  return points;
}

function boxOf(points: Array<[number, number]>) {
  const box = { minX: 180, minY: 90, maxX: -180, maxY: -90 };
  for (const [x, y] of points) {
    box.minX = Math.min(box.minX, x);
    box.maxX = Math.max(box.maxX, x);
    box.minY = Math.min(box.minY, y);
    box.maxY = Math.max(box.maxY, y);
  }
  return box;
}

/** A tight frame. Countries that cross the date line use the unwrapped side, not a box that spans the world. */
function frameFor(iso3: string): { bounds?: [[number, number], [number, number]]; center?: [number, number] } | null {
  const points = pointsFor(iso3);
  if (!points.length) return null;
  const raw = boxOf(points);
  if (raw.maxX - raw.minX <= 120) {
    return { bounds: [[raw.minX, raw.minY], [raw.maxX, raw.maxY]] };
  }
  const shifted = points.map(([x, y]) => [x < 0 ? x + 360 : x, y] as [number, number]);
  const alt = boxOf(shifted);
  const lon = ((alt.minX + alt.maxX) / 2 + 540) % 360 - 180;
  const lat = (alt.minY + alt.maxY) / 2;
  if (alt.maxX - alt.minX <= 120) {
    return { center: [lon, lat] };
  }
  return { center: [lon, lat] };
}

function paintWorld(code: string, year: number, focus: string) {
  if (!code) {
    return {
      indicator: null,
      stats: null,
      data: {
        type: "FeatureCollection" as const,
        features: WORLD.features.map((feature) => {
          const on = feature.properties.iso3 === focus;
          const properties: FeatureProps = {
            iso3: feature.properties.iso3,
            name: feature.properties.name,
            color: on ? HIGHLIGHT : NO_DATA,
            valueLabel: on ? "In this story" : "",
          };
          return { ...feature, properties };
        }),
      },
    };
  }
  const indicator = indicatorByCode(code);
  const rows = ranking(code, year);
  const stats = colorStats(
    rows.map((row) => row.value),
    indicator.scale,
  );
  const values = new Map(rows.map((row) => [row.iso3, row.value]));
  return {
    indicator,
    stats,
    data: {
      type: "FeatureCollection" as const,
      features: WORLD.features.map((feature) => {
        const value = values.has(feature.properties.iso3) ? values.get(feature.properties.iso3)! : null;
        const properties: FeatureProps = {
          iso3: feature.properties.iso3,
          name: feature.properties.name,
          color: paintColor(value, stats, indicator),
          valueLabel: value === null ? `No row in ${year}` : `${year}: ${formatWithUnit(value, indicator)}`,
        };
        return { ...feature, properties };
      }),
    },
  };
}

function paintActivity(rows: { iso3: string; count: number; score?: number }[], asOf: string | null) {
  const heats = new Map(heatRows(rows).map((row) => [row.iso3, row]));
  return {
    indicator: null,
    stats: null,
    data: {
      type: "FeatureCollection" as const,
      features: WORLD.features.map((feature) => {
        const heat = heats.get(feature.properties.iso3);
        const properties: FeatureProps = {
          iso3: feature.properties.iso3,
          name: feature.properties.name,
          color: heat ? heatColor(heat.heat) : NO_DATA,
          valueLabel: heat
            ? `${asOf ?? "This day"} · ${heat.count} topic${heat.count === 1 ? "" : "s"} · ${heat.heat}`
            : "",
        };
        return { ...feature, properties };
      }),
    },
  };
}

export function MapView({
  code,
  year,
  focus,
  onSelect,
  activity,
  asOf = null,
  selected = [],
  fitTo = [],
  wide = false,
  features,
  clickMode = "preview",
  onMode,
  places = {},
}: MapViewProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const popupRef = useRef<MlPopup | null>(null);
  const selectRef = useRef(onSelect);
  const focusRef = useRef(focus);
  const dataRef = useRef<ReturnType<typeof paintWorld>["data"] | null>(null);
  const [ready, setReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const modeRef = useRef(clickMode);
  modeRef.current = clickMode;
  const painted = useMemo(
    () => (activity ? paintActivity(activity, asOf) : paintWorld(code, year, focus)),
    [activity, asOf, code, year, focus],
  );
  const focusCountry = countryByCode(focus);

  selectRef.current = onSelect;
  focusRef.current = focus;
  dataRef.current = painted.data;

  useEffect(() => {
    let dead = false;
    let map: MlMap | null = null;
    const hovered = { id: "" };

    (async () => {
      try {
        const maplibregl = await import("maplibre-gl");
        maplibregl.setWorkerUrl(maplibreWorkerUrl);
        await import("maplibre-gl/dist/maplibre-gl.css");
        if (dead || !container.current || !dataRef.current) return;
        map = new maplibregl.Map({
          container: container.current,
          style: {
            version: 8,
            sources: {},
            layers: [{ id: "ocean", type: "background", paint: { "background-color": MAP_OCEAN } }],
          },
          center: [12, 16],
          zoom: 1.05,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
        });
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
        map.on("load", () => {
          const current = map;
          if (!current || !dataRef.current) return;
          current.addSource("countries", {
            type: "geojson",
            data: dataRef.current as never,
            promoteId: "iso3",
          });
          current.addLayer({
            id: "fill",
            type: "fill",
            source: "countries",
            paint: {
              "fill-color": ["coalesce", ["get", "color"], NO_DATA],
              "fill-opacity": [
                "case",
                ["boolean", ["feature-state", "hover"], false],
                1,
                ["boolean", ["feature-state", "selected"], false],
                1,
                0.9,
              ],
            },
          });
          current.addLayer({
            id: "line",
            type: "line",
            source: "countries",
            paint: { "line-color": "#1c1915", "line-width": 0.45, "line-opacity": 0.35 },
          });
          current.addLayer({
            id: "focus-line",
            type: "line",
            source: "countries",
            filter: ["==", ["get", "iso3"], focusRef.current],
            paint: { "line-color": "#1c1915", "line-width": 2 },
          });
          const popup = new maplibregl.Popup({
            closeButton: false,
            closeOnClick: false,
            offset: 10,
            className: "gpi-popup",
          });
          popupRef.current = popup;
          current.on("mousemove", "fill", (event) => {
                        const feature = event.features?.[0];
            const props = feature?.properties as FeatureProps | undefined;
            if (!props?.iso3) return;
            current.getCanvas().style.cursor = "pointer";
            if (hovered.id && hovered.id !== props.iso3) {
              current.setFeatureState({ source: "countries", id: hovered.id }, { hover: false });
            }
            hovered.id = props.iso3;
            current.setFeatureState({ source: "countries", id: props.iso3 }, { hover: true });
            const value = props.valueLabel
              ? escapeHtml(props.valueLabel)
              : "No observation this year";
            popup
              .setLngLat(event.lngLat)
              .setHTML(`<strong>${escapeHtml(props.name)}</strong><div>${value}</div>`)
              .addTo(current);
          });
          current.on("mouseleave", "fill", () => {
                        current.getCanvas().style.cursor = "";
            if (hovered.id) current.setFeatureState({ source: "countries", id: hovered.id }, { hover: false });
            hovered.id = "";
            popup.remove();
          });
          current.on("click", "fill", (event) => {
            const iso3 = event.features?.[0]?.properties?.iso3;
            if (typeof iso3 !== "string" || !iso3) return;
            if (modeRef.current === "states" || iso3.startsWith("US-")) selectRef.current(iso3);
            else setPreview(iso3);
          });
          mapRef.current = current;
          current.resize();
          setReady(true);
        });
      } catch (error) {
        if (!dead) setMapError(error instanceof Error ? error.message : String(error));
      }
    })();

    return () => {
      dead = true;
      popupRef.current?.remove();
      map?.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const source = map.getSource("countries") as GeoJSONSource | undefined;
    source?.setData((features ? { type: "FeatureCollection", features } : painted.data) as never);
    const chosen = new Set(selected.length ? selected : focus ? [focus] : []);
    const collection = (features ? { type: "FeatureCollection", features } : painted.data) as {
      features: { properties: { iso3: string } }[];
    };
    for (const feature of collection.features) {
      map.setFeatureState({ source: "countries", id: feature.properties.iso3 }, { selected: chosen.has(feature.properties.iso3) });
    }
    if (map.getLayer("focus-line")) {
      map.setFilter("focus-line", chosen.size ? ["in", ["get", "iso3"], ["literal", [...chosen]]] : ["==", ["get", "iso3"], ""]);
    }
  }, [painted, focus, ready, selected, features]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const targets = fitTo.length ? fitTo : focus ? [focus] : [];
    if (!targets.length) return;
    const boxes = targets.map((iso) => frameFor(iso)).filter((frame): frame is NonNullable<ReturnType<typeof frameFor>> => Boolean(frame?.bounds));
    if (!boxes.length) return;
    const bounds = boxes.reduce(
      (box, frame) => {
        const [[minX, minY], [maxX, maxY]] = frame.bounds!;
        return [
          [Math.min(box[0][0], minX), Math.min(box[0][1], minY)],
          [Math.max(box[1][0], maxX), Math.max(box[1][1], maxY)],
        ] as [[number, number], [number, number]];
      },
      boxes[0].bounds!,
    );
    map.fitBounds(bounds, { padding: 36, duration: 0, maxZoom: 5 });
  }, [fitTo, focus, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !focus || fitTo.length) return;
    const frame = frameFor(focus);
    if (!frame) return;
    if (frame.bounds) map.fitBounds(frame.bounds, { padding: 36, duration: 0, maxZoom: 5 });
    else if (frame.center) map.jumpTo({ center: frame.center, zoom: 3.2 });
  }, [focus, ready]);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new ResizeObserver(() => mapRef.current?.resize());
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const indicator: Indicator | null = painted.indicator;

  const place = preview ? places[preview] : undefined;
  const previewName = place?.name ?? (preview ? countryByCode(preview)?.name ?? preview : "");

  return (
    <div className={wide ? "map-card map-wide" : "map-card"}>
      <div className="map-actions" role="group" aria-label="Map click">
        <button type="button" className="text-button" aria-pressed={clickMode === "preview"} onClick={() => onMode?.("preview")}>
          Preview topics
        </button>
        <button type="button" className="text-button" aria-pressed={clickMode === "states"} onClick={() => onMode?.("states")}>
          Show states
        </button>
      </div>
      <div className="map-frame">
        <div ref={container} className="map-canvas" />
        {!ready && !mapError && <p className="map-fallback">Drawing countries…</p>}
        {mapError && <p className="map-fallback">The map did not start.</p>}
        {preview && (
          <aside className="map-preview" role="dialog" aria-label={previewName}>
            <header>
              <strong>{previewName}</strong>
              <button type="button" className="text-button" onClick={() => setPreview(null)}>
                Close
              </button>
            </header>
            <p>{place?.summary || "No topic names this country on the selected day."}</p>
            <ul>
              {(place?.topics ?? []).map((topic) => (
                <li key={topic.slug}>
                  <Link to={topic.href} onClick={() => setPreview(null)}>
                    {topic.title}
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                onSelect(preview);
                setPreview(null);
              }}
            >
              Show {previewName}
            </button>
          </aside>
        )}
      </div>
      {indicator ? (
        <div className="legend-row">
          <div className={indicator.scale === "diverging" ? "legend legend-div" : "legend legend-seq"} />
          <div className="legend-labels">
            <span>{painted.stats ? formatWithUnit(painted.stats.low, indicator) : "Low"}</span>
            <span>{indicator.short}, {year}</span>
            <span>{painted.stats ? formatWithUnit(painted.stats.high, indicator) : "High"}</span>
          </div>
        </div>
      ) : (
        <p className="fine">
          {asOf ? asOf : year}. Darker marks more of the day’s topics, weighted by public interest. Boundaries: Natural Earth.
          {focusCountry && !focusCountry.mapped ? ` ${focusCountry.name} has no polygon on this map.` : ""}
        </p>
      )}
    </div>
  );
}
