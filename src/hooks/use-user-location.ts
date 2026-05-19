"use client";

import * as React from "react";
import {
  FALLBACK_LOCATION,
  readUserLocationCache,
  writeUserLocationCache,
  type CachedUserLocation,
} from "@/lib/user-location-cache";

export type UserLocationStatus = "idle" | "loading" | "ready";

export type UserLocationState = {
  status: UserLocationStatus;
  coords: [number, number] | null;
  label: string;
  source: "gps" | "cache" | "fallback";
  refresh: () => void;
};

function formatCoords(lng: number, lat: number) {
  return `${lat.toFixed(3)}, ${lng.toFixed(3)}`;
}

async function reverseLabel(lat: number, lng: number): Promise<string> {
  const res = await fetch(`/api/v1/geocode/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`);
  if (!res.ok) throw new Error("reverse failed");
  const data = (await res.json()) as { shortLabel?: string };
  return data.shortLabel ?? formatCoords(lng, lat);
}

function useUserLocationCore(): UserLocationState {
  const [status, setStatus] = React.useState<UserLocationStatus>("idle");
  const [coords, setCoords] = React.useState<[number, number] | null>(null);
  const [label, setLabel] = React.useState("");
  const [source, setSource] = React.useState<"gps" | "cache" | "fallback">("fallback");

  const refresh = React.useCallback(() => {
    const cached: CachedUserLocation | null = readUserLocationCache();

    if (cached) {
      setCoords([cached.lng, cached.lat]);
      setLabel(cached.label);
      setSource("cache");
      setStatus("ready");
    } else {
      setCoords(null);
      setLabel("");
      setSource("fallback");
      setStatus("loading");
    }

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      if (cached) {
        setCoords([cached.lng, cached.lat]);
        setLabel(cached.label);
        setSource("cache");
      } else {
        setCoords([FALLBACK_LOCATION.lng, FALLBACK_LOCATION.lat]);
        setLabel(FALLBACK_LOCATION.label);
        setSource("fallback");
      }
      setStatus("ready");
      return;
    }

    setStatus(cached ? "ready" : "loading");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const shortLabel = await reverseLabel(lat, lng);
          setCoords([lng, lat]);
          setLabel(shortLabel);
          setSource("gps");
          writeUserLocationCache({ lng, lat, label: shortLabel });
        } catch {
          const fallbackLabel = formatCoords(lng, lat);
          setCoords([lng, lat]);
          setLabel(fallbackLabel);
          setSource("gps");
          writeUserLocationCache({ lng, lat, label: fallbackLabel });
        }
        setStatus("ready");
      },
      () => {
        if (cached) {
          setCoords([cached.lng, cached.lat]);
          setLabel(cached.label);
          setSource("cache");
        } else {
          setCoords([FALLBACK_LOCATION.lng, FALLBACK_LOCATION.lat]);
          setLabel(FALLBACK_LOCATION.label);
          setSource("fallback");
        }
        setStatus("ready");
      },
      { enableHighAccuracy: true, timeout: 18_000, maximumAge: 120_000 },
    );
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  return { status, coords, label, source, refresh };
}

const UserLocationContext = React.createContext<UserLocationState | null>(null);

/** One geolocation + reverse-geocode pipeline for the whole app shell. */
export function UserLocationProvider({ children }: { children: React.ReactNode }) {
  const value = useUserLocationCore();
  return React.createElement(UserLocationContext.Provider, { value }, children);
}

export function useUserLocation(): UserLocationState {
  const ctx = React.useContext(UserLocationContext);
  if (!ctx) {
    throw new Error("useUserLocation must be used within UserLocationProvider");
  }
  return ctx;
}
