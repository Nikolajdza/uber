"use client";

import * as React from "react";
import type { WsServerMessage } from "@/types/rider";
import { emitAppEvent } from "@/lib/trip-events";

const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL?.replace(/\/$/, "") || "ws://localhost:3001";

/** Match-ish realtime/server.mjs so UI can show ETA without extra deps. */
export const CLIENT_DRIVER_TICK_MS = 850;
export const CLIENT_TICKS_TO_PICKUP = 12;
export const CLIENT_TICKS_TO_DROPOFF = 18;

const WS_FIRST_MESSAGE_GRACE_MS = 2200;

type Handlers = {
  onDriverLocation?: (pos: [number, number], heading: number) => void;
  onTripEvent?: (event: "driver_arrived" | "trip_completed") => void;
};

function offsetNearPickup(pickup: [number, number]): [number, number] {
  return [pickup[0] - 0.008, pickup[1] - 0.006];
}

function headingToward(from: [number, number], to: [number, number]) {
  return (Math.atan2(to[0] - from[0], to[1] - from[1]) * 180) / Math.PI;
}

/**
 * Runs a stepped lerp from → to (inclusive end). Emits start position immediately.
 * @returns cleanup to stop the interval early.
 */
function runSteppedLeg(
  from: [number, number],
  to: [number, number],
  ticks: number,
  tickMs: number,
  onLocation: (pos: [number, number], heading: number) => void,
  onDone: () => void,
): () => void {
  onLocation(from, headingToward(from, to));
  let step = 0;
  const id = window.setInterval(() => {
    step += 1;
    const t = Math.min(1, step / ticks);
    const lng = from[0] + (to[0] - from[0]) * t;
    const lat = from[1] + (to[1] - from[1]) * t;
    onLocation([lng, lat], headingToward(from, to));
    if (t >= 1) {
      window.clearInterval(id);
      onDone();
    }
  }, tickMs);
  return () => window.clearInterval(id);
}

type HandlersRef = React.MutableRefObject<Handlers | undefined>;

function startClientPickupLeg(
  pickup: [number, number],
  handlersRef: HandlersRef,
  onDone: () => void,
): () => void {
  const from = offsetNearPickup(pickup);
  return runSteppedLeg(
    from,
    pickup,
    CLIENT_TICKS_TO_PICKUP,
    CLIENT_DRIVER_TICK_MS,
    (pos, h) => handlersRef.current?.onDriverLocation?.(pos, h),
    () => {
      handlersRef.current?.onTripEvent?.("driver_arrived");
      onDone();
    },
  );
}

function startClientTripLeg(
  pickup: [number, number],
  dropoff: [number, number],
  handlersRef: HandlersRef,
): () => void {
  return runSteppedLeg(
    pickup,
    dropoff,
    CLIENT_TICKS_TO_DROPOFF,
    CLIENT_DRIVER_TICK_MS,
    (pos, h) => handlersRef.current?.onDriverLocation?.(pos, h),
    () => {
      handlersRef.current?.onTripEvent?.("trip_completed");
    },
  );
}

export function useRealtimeTrip(
  tripId: string | undefined,
  pickup: [number, number] | undefined,
  dropoff: [number, number] | undefined,
  handlers?: Handlers,
) {
  const wsRef = React.useRef<WebSocket | null>(null);
  const handlersRef = React.useRef<Handlers | undefined>(handlers);
  const simCleanupRef = React.useRef<(() => void) | null>(null);
  const simModeRef = React.useRef<"off" | "ws" | "fallback">("off");
  const gotWsDriverRef = React.useRef(false);
  const endsRef = React.useRef<{
    tripId?: string;
    pickup?: [number, number];
    dropoff?: [number, number];
  }>({});

  const [usingLocalSimulation, setUsingLocalSimulation] = React.useState(false);

  React.useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  React.useEffect(() => {
    endsRef.current = { tripId, pickup, dropoff };
  }, [tripId, pickup, dropoff]);

  const clearSim = React.useCallback(() => {
    simCleanupRef.current?.();
    simCleanupRef.current = null;
  }, []);

  const sendStartRide = React.useCallback(() => {
    const { tripId: id, pickup: pu, dropoff: do_ } = endsRef.current;
    if (!id || !pu || !do_) return;

    clearSim();

    if (simModeRef.current === "fallback") {
      simCleanupRef.current = startClientTripLeg(pu, do_, handlersRef);
      return;
    }

    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: "start_ride", tripId: id }));
      return;
    }

    simModeRef.current = "fallback";
    setUsingLocalSimulation(true);
    simCleanupRef.current = startClientTripLeg(pu, do_, handlersRef);
  }, [clearSim]);

  React.useEffect(() => {
    if (!tripId || !pickup || !dropoff) return;

    gotWsDriverRef.current = false;
    simModeRef.current = "off";
    setUsingLocalSimulation(false);
    clearSim();

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    const armFallbackTimer = window.setTimeout(() => {
      if (gotWsDriverRef.current) return;
      simModeRef.current = "fallback";
      setUsingLocalSimulation(true);
      try {
        ws.close();
      } catch {
        /* ignore */
      }
      wsRef.current = null;
      simCleanupRef.current = startClientPickupLeg(pickup, handlersRef, () => {
        simCleanupRef.current = null;
      });
    }, WS_FIRST_MESSAGE_GRACE_MS);

    ws.onopen = () => {
      emitAppEvent("realtime:open", { tripId });
      ws.send(
        JSON.stringify({
          action: "subscribe",
          tripId,
          pickup,
          dropoff,
        }),
      );
    };

    ws.onmessage = (ev) => {
      let msg: WsServerMessage;
      try {
        msg = JSON.parse(ev.data as string);
      } catch {
        return;
      }
      if (msg.type === "driver_location") {
        if (!gotWsDriverRef.current) {
          gotWsDriverRef.current = true;
          window.clearTimeout(armFallbackTimer);
          clearSim();
          simModeRef.current = "ws";
          setUsingLocalSimulation(false);
        }
        emitAppEvent("realtime:driver_location", { tripId });
        handlersRef.current?.onDriverLocation?.(msg.position, msg.heading);
      }
      if (msg.type === "trip_event") {
        emitAppEvent("realtime:trip_event", { tripId, event: msg.event });
        handlersRef.current?.onTripEvent?.(msg.event);
      }
    };

    ws.onerror = () => {
      /* rely on timeout → client sim if server is down */
    };

    return () => {
      window.clearTimeout(armFallbackTimer);
      clearSim();
      try {
        ws.close();
      } catch {
        /* ignore */
      }
      wsRef.current = null;
      simModeRef.current = "off";
      gotWsDriverRef.current = false;
    };
  }, [tripId, pickup?.[0], pickup?.[1], dropoff?.[0], dropoff?.[1], clearSim]);

  const pickupEtaMs = CLIENT_TICKS_TO_PICKUP * CLIENT_DRIVER_TICK_MS;
  const pickupEtaLabel =
    pickupEtaMs < 60_000
      ? `~${Math.ceil(pickupEtaMs / 1000)} sec`
      : `~${Math.ceil(pickupEtaMs / 60_000)} min`;

  return { sendStartRide, usingLocalSimulation, pickupEtaLabel };
}
