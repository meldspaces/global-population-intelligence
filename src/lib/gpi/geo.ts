type Ring = number[][];
type Feature = {
  properties: { iso3: string };
  geometry: { type: string; coordinates: Ring[] | Ring[][] };
};

function ringHas(ring: Ring, lon: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const cross = yi > lat !== yj > lat && yj !== yi && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (cross) inside = !inside;
  }
  return inside;
}

export async function countryAt(lon: number, lat: number): Promise<string | null> {
  const world = (await import("@/lib/gpi/world-110m.json")).default as { features: Feature[] };
  for (const feature of world.features) {
    const geometry = feature.geometry;
    const polygons = geometry.type === "Polygon" ? [geometry.coordinates as Ring[]] : (geometry.coordinates as Ring[][]);
    if (polygons.some((polygon) => ringHas(polygon[0], lon, lat))) return feature.properties.iso3;
  }
  return null;
}
