import { NextResponse } from "next/server";
import { z } from "zod";
import type { LineString } from "@/types/rider";

const bodySchema = z.object({
  pickup: z.tuple([z.number(), z.number()]),
  dropoff: z.tuple([z.number(), z.number()]),
});

/** Haversine distance in meters between two [lng,lat] points. */
function haversineMeters(a: [number, number], b: [number, number]): number {
  const R = 6_371_000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const sa =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(sa));
}

/** Generate a slightly-curved fallback polyline so the map still draws a route line. */
function syntheticRoute(
  pickup: [number, number],
  dropoff: [number, number],
): { distanceM: number; durationS: number; geometry: LineString } {
  const N = 14;
  const coords: [number, number][] = [];
  // Light perpendicular curve so the demo doesn't look like a perfect straight line
  const dx = dropoff[0] - pickup[0];
  const dy = dropoff[1] - pickup[1];
  const perp = [-dy, dx] as [number, number];
  const norm = Math.hypot(perp[0], perp[1]) || 1;
  const curveAmp = Math.min(0.004, Math.hypot(dx, dy) * 0.04);
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const bend = Math.sin(t * Math.PI) * curveAmp;
    const lng = pickup[0] + dx * t + (perp[0] / norm) * bend;
    const lat = pickup[1] + dy * t + (perp[1] / norm) * bend;
    coords.push([lng, lat]);
  }
  const distanceM = haversineMeters(pickup, dropoff);
  const avgSpeedKmh = 32;
  const durationS = (distanceM / 1000 / avgSpeedKmh) * 3600;
  return {
    distanceM,
    durationS,
    geometry: { type: "LineString", coordinates: coords },
  };
}

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  try {
    const { fetchOsrmRoute } = await import("@/lib/osrm");
    const route = await fetchOsrmRoute(parsed.data.pickup, parsed.data.dropoff);
    if (!route.geometry?.coordinates?.length) throw new Error("OSRM returned empty geometry");
    return NextResponse.json(route);
  } catch {
    // OSRM unavailable (rate limits, network) → return a usable synthetic route so the demo flow never breaks.
    const route = syntheticRoute(parsed.data.pickup, parsed.data.dropoff);
    return NextResponse.json({ ...route, fallback: true });
  }
}
