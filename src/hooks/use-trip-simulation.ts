"use client";

import * as React from "react";
import type { LineString } from "@/types/rider";

export type SimLeg = "idle" | "pickup_leg" | "trip_leg";

export type TripSimState = {
  leg: SimLeg;
  totalMs: number;
  remainingMs: number;
};

type Options = {
  /** Current trip phase from the store (raw string). */
  phase: string | undefined;
  pickup: [number, number] | undefined;
  dropoff: [number, number] | undefined;
  /** Trip route (pickup → dropoff). */
  route: LineString | undefined;
  /** Driver's approach route from a nearby start to pickup (follows roads). */
  pickupRoute: LineString | undefined;
  /** Driver approaches pickup over this duration (default 14 s). */
  pickupLegMs?: number;
  /** Override trip duration; otherwise scaled from route shape. */
  tripLegMs?: number;
  onDriverLocation: (pos: [number, number], heading: number) => void;
  onPickupArrived: () => void;
  onTripCompleted: () => void;
};

function bearing(a: [number, number], b: [number, number]) {
  return (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;
}

function cumLengths(coords: [number, number][]): number[] {
  const out = [0];
  for (let i = 1; i < coords.length; i++) {
    const dx = coords[i][0] - coords[i - 1][0];
    const dy = coords[i][1] - coords[i - 1][1];
    out.push(out[i - 1] + Math.hypot(dx, dy));
  }
  return out;
}

const DISPATCH_THROTTLE_MS = 110;
const STATE_TICK_MS = 250;

/**
 * Smooth client-side simulation of the driver's movement.
 *
 * - On phase `driver_en_route` → animates approach to pickup (slight curve).
 * - On phase `in_progress`     → animates along OSRM route coordinates (or pickup→dropoff fallback).
 *
 * Throttles store dispatch and React state updates so map / sheet stay responsive at 60Hz.
 */
export function useTripSimulation({
  phase,
  pickup,
  dropoff,
  route,
  pickupRoute,
  pickupLegMs,
  tripLegMs,
  onDriverLocation,
  onPickupArrived,
  onTripCompleted,
}: Options): TripSimState {
  const rafRef = React.useRef<number | null>(null);
  const lastDispatchRef = React.useRef(0);
  const lastStateTickRef = React.useRef(0);

  const handlersRef = React.useRef({ onDriverLocation, onPickupArrived, onTripCompleted });
  React.useEffect(() => {
    handlersRef.current = { onDriverLocation, onPickupArrived, onTripCompleted };
  }, [onDriverLocation, onPickupArrived, onTripCompleted]);

  const [legState, setLegState] = React.useState<TripSimState>({
    leg: "idle",
    totalMs: 0,
    remainingMs: 0,
  });

  const cancel = React.useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runLeg = React.useCallback(
    (leg: SimLeg, coords: [number, number][], totalMs: number) => {
      cancel();
      if (coords.length < 2 || totalMs <= 0) return;

      const lens = cumLengths(coords);
      const totalLen = lens[lens.length - 1];
      if (totalLen === 0) return;

      const start = performance.now();
      lastDispatchRef.current = 0;
      lastStateTickRef.current = 0;
      setLegState({ leg, totalMs, remainingMs: totalMs });

      handlersRef.current.onDriverLocation(coords[0], bearing(coords[0], coords[1]));

      const tick = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / totalMs);
        const target = t * totalLen;

        let i = 1;
        while (i < lens.length && lens[i] < target) i++;
        if (i >= lens.length) i = lens.length - 1;

        const segLen = lens[i] - lens[i - 1];
        const localT = segLen === 0 ? 0 : (target - lens[i - 1]) / segLen;
        const lng = coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * localT;
        const lat = coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * localT;
        const heading = bearing(coords[i - 1], coords[i]);

        if (now - lastDispatchRef.current >= DISPATCH_THROTTLE_MS || t >= 1) {
          lastDispatchRef.current = now;
          handlersRef.current.onDriverLocation([lng, lat], heading);
        }

        if (now - lastStateTickRef.current >= STATE_TICK_MS || t >= 1) {
          lastStateTickRef.current = now;
          setLegState({ leg, totalMs, remainingMs: Math.max(0, totalMs - elapsed) });
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          setLegState({ leg: "idle", totalMs: 0, remainingMs: 0 });
          if (leg === "pickup_leg") handlersRef.current.onPickupArrived();
          else handlersRef.current.onTripCompleted();
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [cancel],
  );

  React.useEffect(() => {
    cancel();

    if (!pickup) {
      setLegState({ leg: "idle", totalMs: 0, remainingMs: 0 });
      return;
    }

    if (phase === "driver_en_route") {
      // Prefer the real OSRM approach route (follows roads). Fall back to a synthetic curve
      // only if the route hasn't been fetched yet — flow never blocks.
      const approach: [number, number][] =
        pickupRoute?.coordinates && pickupRoute.coordinates.length >= 2
          ? (pickupRoute.coordinates as [number, number][])
          : (() => {
              const [plng, plat] = pickup;
              return [
                [plng - 0.012, plat - 0.009],
                [plng - 0.008, plat - 0.005],
                [plng - 0.005, plat - 0.002],
                [plng - 0.002, plat - 0.0006],
                [plng, plat],
              ];
            })();
      const auto = Math.min(28_000, Math.max(10_000, approach.length * 250));
      runLeg("pickup_leg", approach, pickupLegMs ?? auto);
      return;
    }

    if (phase === "in_progress" && dropoff) {
      const coords =
        route?.coordinates && route.coordinates.length >= 2
          ? (route.coordinates as [number, number][])
          : [pickup, dropoff];
      const auto = Math.min(40_000, Math.max(15_000, coords.length * 800));
      runLeg("trip_leg", coords, tripLegMs ?? auto);
      return;
    }

    setLegState({ leg: "idle", totalMs: 0, remainingMs: 0 });
  }, [
    phase,
    pickup?.[0],
    pickup?.[1],
    dropoff?.[0],
    dropoff?.[1],
    route,
    pickupRoute,
    pickupLegMs,
    tripLegMs,
    runLeg,
    cancel,
  ]);

  React.useEffect(() => () => cancel(), [cancel]);

  return legState;
}
