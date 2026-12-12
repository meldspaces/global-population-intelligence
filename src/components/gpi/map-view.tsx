import { memo, useEffect, useMemo, useRef, useState } from "react";
import type { GeoJSONSource, Map as MlMap, Popup as MlPopup } from "maplibre-gl";
import worldJson from "@/lib/gpi/world-110m.json";
import citiesJson from "@/lib/gpi/cities.json";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import {
  colorStats,
  countryByCode,
  formatWithUnit,
  indicatorByCode,
  MAP_OCEAN,
  NO_DATA,
  paintColor,
  seriesReadings,
  type Indicator,
} from "@/lib/gpi/model";
import { heatColor, heatRows, humanDate } from "@/lib/gpi/public-copy";

export const STATE_LAYERS: Record<string, string> = { USA: "US" };

const CITIES = citiesJson as { name: string; iso3: string; lon: number; lat: number; pop: number }[];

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
  carryForward?: boolean;
  asOf?: string | null;
  selected?: string[];
  fitTo?: string[];
  wide?: boolean;
  places?: Record<string, MapPlace>;
  subnational?: Array<{
    type: "Feature";
    properties: { iso3: string; name: string; color?: string; valueLabel?: string };
    geometry: { type: string; coordinates: unknown };
  }>;
  stateFocus?: string | null;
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

const WORLD_BOUNDS: [[number, number], [number, number]] = [[-168, -56], [188, 78]];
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
function frameForFeature(
  iso3: string,
  features: MapViewProps["features"],
): { bounds?: [[number, number], [number, number]] } | null {
  const feature = features?.find((item) => item.properties.iso3 === iso3);
  if (!feature) return null;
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
  if (!points.length) return null;
  const raw = boxOf(points);
  return { bounds: [[raw.minX, raw.minY], [raw.maxX, raw.maxY]] };
}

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

function paintWorld(code: string, year: number, carryForward: boolean) {
  if (!code) {
    return {
      indicator: null,
      stats: null,
      colored: 0,
      data: {
        type: "FeatureCollection" as const,
        features: WORLD.features.map((feature) => {
          const properties: FeatureProps = {
            iso3: feature.properties.iso3,
            name: feature.properties.name,
            color: NO_DATA,
            valueLabel: "",
          };
          return { ...feature, properties };
        }),
      },
    };
  }
  const indicator = indicatorByCode(code);
  const rows = seriesReadings(code, year, carryForward);
  const stats = colorStats(
    rows.map((row) => row.value),
    indicator.scale,
  );
  const values = new Map(rows.map((row) => [row.iso3, row]));
  const features = WORLD.features.map((feature) => {
    const reading = values.get(feature.properties.iso3) ?? null;
    const properties: FeatureProps = {
      iso3: feature.properties.iso3,
      name: feature.properties.name,
      color: paintColor(reading?.value ?? null, stats, indicator),
      valueLabel: reading ? `${reading.year}: ${formatWithUnit(reading.value, indicator)}` : "No available data",
    };
    return { ...feature, properties };
  });
  return {
    indicator,
    stats,
    colored: features.filter((feature) => feature.properties.color !== NO_DATA).length,
    data: { type: "FeatureCollection" as const, features },
  };
}

function paintActivity(rows: { iso3: string; count: number; score?: number }[], asOf: string | null) {
  const heats = new Map(heatRows(rows).map((row) => [row.iso3, row]));
  const features = WORLD.features.map((feature) => {
    const heat = heats.get(feature.properties.iso3);
    const properties: FeatureProps = {
      iso3: feature.properties.iso3,
      name: feature.properties.name,
      color: heat ? heatColor(heat.heat) : NO_DATA,
      valueLabel: heat
        ? `${asOf ? humanDate(asOf) : "This day"} · ${heat.count} topic${heat.count === 1 ? "" : "s"}`
        : "",
    };
    return { ...feature, properties };
  });
  return {
    indicator: null,
    stats: null,
    colored: features.filter((feature) => feature.properties.color !== NO_DATA).length,
    data: { type: "FeatureCollection" as const, features },
  };
}

function MapViewInner({
  code,
  year,
  focus,
  onSelect,
  activity,
  carryForward = false,
  asOf = null,
  selected = [],
  fitTo = [],
  wide = false,
  features,
  subnational = [],
  stateFocus = null,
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
  const placesRef = useRef(places);
  placesRef.current = places;
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const markedRef = useRef<Set<string>>(new Set());
  const subnationalRef = useRef(subnational);
  subnationalRef.current = subnational;
  const painted = useMemo(
    () => (activity ? paintActivity(activity, asOf) : paintWorld(code, year, carryForward)),
    [activity, asOf, code, year, carryForward],
  );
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
        await new Promise((resolve) => setTimeout(resolve, 0));
        if (dead || !container.current || !dataRef.current) return;
        map = new maplibregl.Map({
          container: container.current,
          style: {
            version: 8,
            sources: {},
            layers: [{ id: "ocean", type: "background", paint: { "background-color": MAP_OCEAN } }],
          },
          center: [10, 12],
          zoom: 1.4,
          minZoom: 0.8,
          maxZoom: 7.2,
          renderWorldCopies: false,
          cooperativeGestures: true,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
        });
        map.on("load", () => {
          const current = map;
          if (!current || !dataRef.current) return;
          const features = dataRef.current.features ?? [];
          current.addSource("countries", {
            type: "geojson",
            data: { type: "FeatureCollection", features: features.slice(0, 16) },
            promoteId: "iso3",
          });
          let shown = Math.min(16, features.length);
          const paintCountries = () => {
            if (dead) return;
            shown = Math.min(features.length, shown + 16);
            const source = current.getSource("countries") as GeoJSONSource | undefined;
            source?.setData({ type: "FeatureCollection", features: features.slice(0, shown) } as never);
            if (shown < features.length) setTimeout(paintCountries, 0);
          };
          setTimeout(paintCountries, 0);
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
          current.addSource("cities", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features: CITIES.map((city) => ({
                type: "Feature" as const,
                properties: { name: city.name, iso3: city.iso3, pop: city.pop },
                geometry: { type: "Point" as const, coordinates: [city.lon, city.lat] },
              })),
            },
          });
          current.addSource("states", {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] },
            promoteId: "iso3",
          });
          current.addLayer({
            id: "state-fill",
            type: "fill",
            source: "states",
            paint: { "fill-color": ["coalesce", ["get", "color"], "#d7c4ae"], "fill-opacity": 0.55 },
          });
          current.addLayer({
            id: "state-line",
            type: "line",
            source: "states",
            paint: { "line-color": "#1c1915", "line-width": 1.1 },
          });
          current.addLayer({
            id: "cities",
            type: "circle",
            source: "cities",
            minzoom: 4.2,
            paint: {
              "circle-radius": ["interpolate", ["linear"], ["zoom"], 4.2, 2.5, 7, 6],
              "circle-color": "#9a3412",
              "circle-stroke-width": 1,
              "circle-stroke-color": "#fff7ed",
              "circle-opacity": 0.9,
            },
          });
          const popup = new maplibregl.Popup({
            closeButton: false,
            closeOnClick: false,
            offset: 10,
            className: "gpi-popup",
          });
          popupRef.current = popup;
          const canvas = current.getCanvas();
          const keepPageScroll = () => {
            const top = window.scrollY;
            requestAnimationFrame(() => window.scrollTo({ top, left: 0, behavior: "instant" }));
          };
          canvas.addEventListener("focus", keepPageScroll);
          current.fitBounds(WORLD_BOUNDS, { padding: 12, duration: 0 });
          current.setMinZoom(current.getZoom());
          current.on("click", () => current.cooperativeGestures.disable());
          current.getContainer().addEventListener("pointerleave", () => current.cooperativeGestures.enable());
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
            const place = placesRef.current[props.iso3];
            const topics = (place?.topics ?? []).slice(0, 4).map((topic) => `<li>${escapeHtml(topic.title)}</li>`).join("");
            const value = props.valueLabel ? escapeHtml(props.valueLabel) : "No observation this year";
            popup
              .setLngLat(event.lngLat)
              .setHTML(`<strong>${escapeHtml(props.name)}</strong><div>${value}</div>${topics ? `<ul>${topics}</ul>` : ""}`)
              .addTo(current);
          });
          current.on("mousemove", "cities", (event) => {
            const props = event.features?.[0]?.properties as { name?: string; pop?: number } | undefined;
            if (!props?.name) return;
            current.getCanvas().style.cursor = "pointer";
            const people = Number(props.pop || 0).toLocaleString("en-US");
            popup
              .setLngLat(event.lngLat)
              .setHTML(`<strong>${escapeHtml(props.name)}</strong><div>${people} people</div><div>Natural Earth populated places, PopMax, public domain. This is not a census rate.</div>`)
              .addTo(current);
          });
          current.on("mouseleave", "fill", () => {
                        current.getCanvas().style.cursor = "";
            if (hovered.id) current.setFeatureState({ source: "countries", id: hovered.id }, { hover: false });
            hovered.id = "";
            popup.remove();
          });
          current.on("click", "state-fill", (event) => {
            const iso3 = event.features?.[0]?.properties?.iso3;
            if (typeof iso3 !== "string" || !iso3) return;
            selectRef.current(iso3);
          });
          current.on("click", "fill", (event) => {
            const stateHit = current.queryRenderedFeatures(event.point, { layers: ["state-fill"] });
            if (stateHit.length) return;
            const iso3 = event.features?.[0]?.properties?.iso3;
            if (typeof iso3 !== "string" || !iso3) return;
            selectRef.current(iso3);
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

  function applyMarks(map: MlMap, marked: Set<string>) {
    const previous = markedRef.current;
    for (const iso of previous) {
      if (!marked.has(iso)) map.setFeatureState({ source: "countries", id: iso }, { selected: false });
    }
    for (const iso of marked) {
      if (!previous.has(iso)) map.setFeatureState({ source: "countries", id: iso }, { selected: true });
    }
    markedRef.current = marked;
    if (map.getLayer("focus-line")) {
      map.setFilter("focus-line", marked.size ? ["in", ["get", "iso3"], ["literal", [...marked]]] : ["==", ["get", "iso3"], ""]);
    }
    if (map.getLayer("cities")) {
      const only = marked.size === 1 ? [...marked][0] : "";
      map.setFilter("cities", only ? ["==", ["get", "iso3"], only] : ["has", "iso3"]);
    }
  }

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const source = map.getSource("countries") as GeoJSONSource | undefined;
    const base = features ? { type: "FeatureCollection" as const, features } : painted.data;
    source?.setData(base as never);
    const current = selectedRef.current;
    const marked = new Set(current.length ? current : focusRef.current ? [focusRef.current] : []);
    markedRef.current = new Set();
    applyMarks(map, marked);
  }, [painted, features, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const marked = new Set(selected.length ? selected : focus ? [focus] : []);
    applyMarks(map, marked);
  }, [selected, focus, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const states = map.getSource("states") as GeoJSONSource | undefined;
    states?.setData({ type: "FeatureCollection", features: subnational } as never);
    for (const feature of subnational) {
      map.setFeatureState({ source: "states", id: feature.properties.iso3 }, { selected: feature.properties.iso3 === stateFocus });
    }
  }, [subnational, stateFocus, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const targets = fitTo.length ? fitTo : focus ? [focus] : [];
    if (!targets.length) {
      map.fitBounds(WORLD_BOUNDS, { padding: 12, duration: 0, maxZoom: map.getMinZoom() || 2 });
      return;
    }
    const boxes = targets
      .map((iso) => frameForFeature(iso, subnational) ?? frameForFeature(iso, features) ?? frameFor(iso))
      .filter((frame): frame is NonNullable<ReturnType<typeof frameFor>> => Boolean(frame?.bounds));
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
    map.fitBounds(bounds, { padding: 28, duration: 0, maxZoom: 6.8 });
  }, [fitTo, focus, ready, features, subnational]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !focus || fitTo.length) return;
    const frame = frameFor(focus);
    if (!frame) return;
    if (frame.bounds) map.fitBounds(frame.bounds, { padding: 28, duration: 0, maxZoom: 6.8 });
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

  return (
    <div className={wide ? "map-card map-wide" : "map-card"}>
      <div className="map-frame" data-colored={painted.colored} data-series={code || ""}>
        <div ref={container} className="map-canvas" />
        {!ready && !mapError && <p className="map-fallback">Drawing countries…</p>}
        {mapError && <p className="map-fallback">The map did not start.</p>}
      </div>
      {indicator ? (
        <div className="legend-row">
          <div className={indicator.scale === "diverging" ? "legend legend-div" : "legend legend-seq"} />
          <div className="legend-labels">
            <span>{painted.stats ? formatWithUnit(painted.stats.low, indicator) : "Low"}</span>
            <span>{indicator.short}, {carryForward ? `latest by ${year}` : year}</span>
            <span>{painted.stats ? formatWithUnit(painted.stats.high, indicator) : "High"}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export const MapView = memo(MapViewInner);
