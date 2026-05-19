export const USER_LOCATION_KEY = "uber_user_location_v1";

export type CachedUserLocation = {
  lng: number;
  lat: number;
  label: string;
  updatedAt: number;
};

const MAX_AGE_MS = 30 * 60 * 1000;

export function readUserLocationCache(): CachedUserLocation | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(USER_LOCATION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedUserLocation;
    if (Date.now() - parsed.updatedAt > MAX_AGE_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeUserLocationCache(loc: Omit<CachedUserLocation, "updatedAt">) {
  if (typeof window === "undefined") return;
  const payload: CachedUserLocation = { ...loc, updatedAt: Date.now() };
  sessionStorage.setItem(USER_LOCATION_KEY, JSON.stringify(payload));
}

/** Srbija / Beograd — kada nema GPS ili je odbijen. */
export const FALLBACK_LOCATION = {
  lng: 20.4489,
  lat: 44.7866,
  label: "Belgrade, Serbia",
} as const;
