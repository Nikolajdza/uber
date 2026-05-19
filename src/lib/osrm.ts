import type { LineString } from "@/types/rider";

export interface OsrmRouteResult {
  distanceM: number;
  durationS: number;
  geometry: LineString;
}

/**
 * Uses the public Project OSRM demo (free). For production, self-host or use a paid router.
 */
export async function fetchOsrmRoute(
  pickup: [number, number],
  dropoff: [number, number],
): Promise<OsrmRouteResult> {
  const url = `https://router.project-osrm.org/route/v1/driving/${pickup[0]},${pickup[1]};${dropoff[0]},${dropoff[1]}?overview=full&geometries=geojson`;
  const res = await fetch(url, {
    headers: { "User-Agent": "uber-clone-demo/1.0 (educational)" },
    next: { revalidate: 0 },
  });
  if (!res.ok) throw new Error(`OSRM error ${res.status}`);
  const data = (await res.json()) as {
    routes?: { distance: number; duration: number; geometry: LineString }[];
  };
  const route = data.routes?.[0];
  if (!route) throw new Error("No route returned");
  return {
    distanceM: route.distance,
    durationS: route.duration,
    geometry: route.geometry,
  };
}
