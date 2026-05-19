"use client";

import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import * as React from "react";
import type { LineString } from "@/types/rider";

export type MapStylePreset = "carto-dark" | "carto-light";

type RouteFitMode = "always" | "once" | "never";

type MapViewProps = {
  className?: string;
  center: [number, number];
  zoom?: number;
  pickup?: [number, number];
  dropoff?: [number, number];
  driver?: [number, number];
  /** Optional bearing in degrees; used to rotate the car icon if provided. */
  driverHeading?: number;
  route?: LineString;
  /** Optional second route (e.g. driver's approach to pickup) rendered as a dashed line. */
  pickupRoute?: LineString;
  /** Dark Carto basemap (Uber-like). Light Carto for contrast pages. */
  mapStyle?: MapStylePreset;
  /** How often to fit camera to route bounds (live tracking should use once/never). */
  routeFitMode?: RouteFitMode;
  /** When provided, the map smoothly eases to this point (used while tracking driver). */
  followCenter?: boolean;
  /** Extra small markers (e.g. idle drivers on home / matching). */
  nearbyVehicles?: [number, number][];
};

/** Carto vector styles — proper road hierarchy, clean type, Uber-like aesthetic. */
const STYLE_URLS: Record<MapStylePreset, string> = {
  "carto-dark": "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
  "carto-light": "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
};

function pickupMarkerEl() {
  const el = document.createElement("div");
  el.style.width = "28px";
  el.style.height = "28px";
  el.style.borderRadius = "9999px";
  el.style.background = "#22c55e";
  el.style.border = "3px solid #fff";
  el.style.boxShadow = "0 4px 14px rgba(0,0,0,0.45)";
  el.title = "Pickup";
  return el;
}

function dropoffMarkerEl() {
  const el = document.createElement("div");
  el.style.width = "28px";
  el.style.height = "28px";
  el.style.borderRadius = "6px";
  el.style.background = "#0a0a0a";
  el.style.border = "3px solid #fff";
  el.style.boxShadow = "0 4px 14px rgba(0,0,0,0.45)";
  el.title = "Dropoff";
  return el;
}

function nearbyMarkerEl() {
  const el = document.createElement("div");
  el.style.width = "12px";
  el.style.height = "12px";
  el.style.borderRadius = "9999px";
  el.style.background = "#f59e0b";
  el.style.border = "2px solid #fff";
  el.style.boxShadow = "0 2px 8px rgba(0,0,0,0.35)";
  el.style.pointerEvents = "none";
  return el;
}

function driverMarkerEl() {
  const wrap = document.createElement("div");
  wrap.style.width = "44px";
  wrap.style.height = "44px";
  wrap.style.display = "grid";
  wrap.style.placeItems = "center";
  wrap.style.pointerEvents = "none";

  const halo = document.createElement("div");
  halo.style.position = "absolute";
  halo.style.width = "44px";
  halo.style.height = "44px";
  halo.style.borderRadius = "9999px";
  halo.style.background = "rgba(59,130,246,0.18)";
  halo.style.animation = "uber-driver-halo 1.6s ease-in-out infinite";
  wrap.appendChild(halo);

  const dot = document.createElement("div");
  dot.style.position = "relative";
  dot.style.width = "26px";
  dot.style.height = "26px";
  dot.style.borderRadius = "9999px";
  dot.style.background = "#3b82f6";
  dot.style.border = "3px solid #fff";
  dot.style.boxShadow = "0 6px 18px rgba(0,0,0,0.55)";
  dot.style.transition = "transform 220ms linear";
  dot.title = "Driver";
  wrap.appendChild(dot);

  return { wrap, dot };
}

// CSS keyframes injected once for the driver halo pulse.
function ensureDriverHaloKeyframes() {
  if (typeof document === "undefined") return;
  if (document.getElementById("uber-driver-halo-css")) return;
  const style = document.createElement("style");
  style.id = "uber-driver-halo-css";
  style.textContent = `
@keyframes uber-driver-halo {
  0%   { transform: scale(0.7); opacity: 0.7; }
  70%  { transform: scale(1.4); opacity: 0;   }
  100% { transform: scale(1.4); opacity: 0;   }
}`;
  document.head.appendChild(style);
}

export function MapView({
  className,
  center,
  zoom = 13,
  pickup,
  dropoff,
  driver,
  driverHeading,
  route,
  pickupRoute,
  mapStyle = "carto-dark",
  routeFitMode = "always",
  followCenter = false,
  nearbyVehicles,
}: MapViewProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<maplibregl.Map | null>(null);
  const routeFitOnceDoneRef = React.useRef(false);

  // Persistent marker handles so per-frame updates are smooth (no remove/re-add flicker).
  const pickupMarkerRef = React.useRef<maplibregl.Marker | null>(null);
  const dropoffMarkerRef = React.useRef<maplibregl.Marker | null>(null);
  const driverMarkerRef = React.useRef<{ marker: maplibregl.Marker; dot: HTMLDivElement } | null>(null);
  const nearbyMarkersRef = React.useRef<maplibregl.Marker[]>([]);

  React.useEffect(() => {
    ensureDriverHaloKeyframes();
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: STYLE_URLS[mapStyle],
      center,
      zoom,
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true, showCompass: false }), "top-right");
    map.setPadding({ top: 8, right: 8, bottom: 8, left: 8 });
    mapRef.current = map;

    return () => {
      pickupMarkerRef.current?.remove();
      dropoffMarkerRef.current?.remove();
      driverMarkerRef.current?.marker.remove();
      nearbyMarkersRef.current.forEach((m) => m.remove());
      pickupMarkerRef.current = null;
      dropoffMarkerRef.current = null;
      driverMarkerRef.current = null;
      nearbyMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Center / follow camera.
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (followCenter) {
      map.easeTo({ center, zoom: map.getZoom(), duration: 350 });
    } else {
      map.jumpTo({ center, zoom });
    }
  }, [center[0], center[1], zoom, followCenter]);

  // Pickup marker (rare updates).
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!pickup) {
      pickupMarkerRef.current?.remove();
      pickupMarkerRef.current = null;
      return;
    }
    if (!pickupMarkerRef.current) {
      pickupMarkerRef.current = new maplibregl.Marker({ element: pickupMarkerEl() })
        .setLngLat(pickup)
        .addTo(map);
    } else {
      pickupMarkerRef.current.setLngLat(pickup);
    }
  }, [pickup?.[0], pickup?.[1]]);

  // Dropoff marker.
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!dropoff) {
      dropoffMarkerRef.current?.remove();
      dropoffMarkerRef.current = null;
      return;
    }
    if (!dropoffMarkerRef.current) {
      dropoffMarkerRef.current = new maplibregl.Marker({ element: dropoffMarkerEl() })
        .setLngLat(dropoff)
        .addTo(map);
    } else {
      dropoffMarkerRef.current.setLngLat(dropoff);
    }
  }, [dropoff?.[0], dropoff?.[1]]);

  // Driver marker — persistent so high-frequency position updates are smooth.
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!driver) {
      driverMarkerRef.current?.marker.remove();
      driverMarkerRef.current = null;
      return;
    }
    if (!driverMarkerRef.current) {
      const { wrap, dot } = driverMarkerEl();
      const marker = new maplibregl.Marker({ element: wrap }).setLngLat(driver).addTo(map);
      driverMarkerRef.current = { marker, dot };
    } else {
      driverMarkerRef.current.marker.setLngLat(driver);
    }
    if (typeof driverHeading === "number" && driverMarkerRef.current) {
      driverMarkerRef.current.dot.style.transform = `rotate(${driverHeading}deg)`;
    }
  }, [driver?.[0], driver?.[1], driverHeading]);

  // Nearby decoy vehicles — recreate cheaply when the set changes (low-frequency).
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    nearbyMarkersRef.current.forEach((m) => m.remove());
    nearbyMarkersRef.current = [];
    (nearbyVehicles ?? []).forEach((ll) => {
      const m = new maplibregl.Marker({ element: nearbyMarkerEl() }).setLngLat(ll).addTo(map);
      nearbyMarkersRef.current.push(m);
    });
  }, [nearbyVehicles?.length, nearbyVehicles?.map((p) => `${p[0]},${p[1]}`).join("|")]);

  // Driver pickup approach route (dashed, lighter — distinguishes from main trip route).
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const sourceId = "pickup-route";
    const layerId = "pickup-route-layer";

    const apply = () => {
      if (!pickupRoute || pickupRoute.coordinates.length < 2) {
        if (map.getLayer(layerId)) map.removeLayer(layerId);
        if (map.getSource(sourceId)) map.removeSource(sourceId);
        return;
      }
      const geojson = { type: "Feature" as const, properties: {}, geometry: pickupRoute };
      if (map.getSource(sourceId)) {
        (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(geojson);
      } else {
        map.addSource(sourceId, { type: "geojson", data: geojson });
        map.addLayer({
          id: layerId,
          type: "line",
          source: sourceId,
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#ffffff",
            "line-width": 3.5,
            "line-opacity": 0.75,
            "line-dasharray": [1.5, 1.5],
          },
        });
      }
    };

    if (!map.isStyleLoaded()) {
      map.once("load", apply);
      return () => {
        map.off("load", apply);
      };
    }
    apply();
    return undefined;
  }, [pickupRoute]);

  // Route line (casing + main, for an elegant Uber-like look).
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const sourceId = "route-line";
    const casingId = "route-line-casing";
    const mainId = "route-line-main";

    const apply = () => {
      if (!route || route.coordinates.length < 2) {
        routeFitOnceDoneRef.current = false;
        if (map.getLayer(mainId)) map.removeLayer(mainId);
        if (map.getLayer(casingId)) map.removeLayer(casingId);
        if (map.getSource(sourceId)) map.removeSource(sourceId);
        return;
      }
      const geojson = { type: "Feature" as const, properties: {}, geometry: route };
      if (map.getSource(sourceId)) {
        (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(geojson);
      } else {
        map.addSource(sourceId, { type: "geojson", data: geojson });
        map.addLayer({
          id: casingId,
          type: "line",
          source: sourceId,
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#000000",
            "line-width": 10,
            "line-blur": 4,
            "line-opacity": 0.55,
          },
        });
        map.addLayer({
          id: mainId,
          type: "line",
          source: sourceId,
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#ffffff",
            "line-width": 5,
            "line-opacity": 0.96,
          },
        });
      }
      const coords = route.coordinates;
      const b = new maplibregl.LngLatBounds(coords[0] as [number, number], coords[0] as [number, number]);
      for (let i = 1; i < coords.length; i++) {
        b.extend(coords[i] as [number, number]);
      }
      const shouldFit =
        routeFitMode === "always" ||
        (routeFitMode === "once" && !routeFitOnceDoneRef.current);
      if (shouldFit) {
        map.fitBounds(b, { padding: 80, maxZoom: 15, duration: 600 });
        if (routeFitMode === "once") routeFitOnceDoneRef.current = true;
      }
    };

    if (!map.isStyleLoaded()) {
      map.once("load", apply);
      return () => {
        map.off("load", apply);
      };
    }
    apply();
    return undefined;
  }, [route, routeFitMode]);

  return (
    <div
      ref={containerRef}
      className={cnMapShell(className)}
      style={{ minHeight: "100%" }}
    />
  );
}

function cnMapShell(className?: string) {
  return [className ?? "h-full w-full", "map-view-root overflow-hidden rounded-none"]
    .filter(Boolean)
    .join(" ");
}
