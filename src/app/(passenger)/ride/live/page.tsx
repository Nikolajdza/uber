"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Phone, MessageCircle, Shield } from "lucide-react";
import { toast } from "sonner";
import { AvatarCircle } from "@/components/rider/AvatarCircle";
import { RiderBottomSheet } from "@/components/rider/RiderBottomSheet";
import { RiderHeader } from "@/components/rider/RiderHeader";
import { useRiderTrip } from "@/features/rides/hooks/use-rider-trip";
import { useTripPersistHydrated } from "@/features/rides/hooks/use-trip-persist-hydrated";
import { useTripSimulation } from "@/hooks/use-trip-simulation";
import { mockNearbyVehiclePositions } from "@/lib/mock-nearby-vehicles";
import { FALLBACK_LOCATION, readUserLocationCache } from "@/lib/user-location-cache";

const MapView = dynamic(() => import("@/features/map").then((m) => m.MapView), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-zinc-900" />,
});

const PHASE_FINDING_MS = 1600;
const PHASE_MATCHED_MS = 700;

export default function RideLivePage() {
  const router = useRouter();
  const hydrated = useTripPersistHydrated();
  const { state, dispatch } = useRiderTrip();
  const active = state.active;

  const redirectedRef = React.useRef(false);
  const announcedRef = React.useRef({ finding: false, matched: false, enroute: false, arrived: false, completed: false });

  // Empty trip → bounce to booking with a clear message.
  React.useEffect(() => {
    if (!hydrated) return;
    if (active) return;
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    toast.message("No active trip — opening booking.");
    router.replace("/ride/book");
  }, [hydrated, active, router]);

  // Phase machine: finding → matched (auto-assigns driver) → driver_en_route (starts sim).
  React.useEffect(() => {
    if (!active) return;
    if (active.phase === "finding") {
      const t = window.setTimeout(() => dispatch({ type: "SET_PHASE", phase: "matched" }), PHASE_FINDING_MS);
      return () => window.clearTimeout(t);
    }
    if (active.phase === "matched") {
      const t = window.setTimeout(() => dispatch({ type: "SET_PHASE", phase: "driver_en_route" }), PHASE_MATCHED_MS);
      return () => window.clearTimeout(t);
    }
  }, [active?.id, active?.phase, dispatch]);

  // Phase-based toasts (announced once each).
  React.useEffect(() => {
    if (!active) return;
    if (active.phase === "finding" && !announcedRef.current.finding) {
      announcedRef.current.finding = true;
      toast.message("Looking for a driver near you…");
    }
    if (active.phase === "matched" && active.driver && !announcedRef.current.matched) {
      announcedRef.current.matched = true;
      toast.success(`${active.driver.name} accepted your ride`, {
        description: `${active.driver.vehicle} · ${active.driver.plate}`,
      });
    }
    if (active.phase === "driver_en_route" && !announcedRef.current.enroute) {
      announcedRef.current.enroute = true;
      toast.message("Driver is on the way");
    }
    if (active.phase === "driver_arrived" && !announcedRef.current.arrived) {
      announcedRef.current.arrived = true;
      toast.success("Your driver has arrived");
    }
    if (active.phase === "completed" && !announcedRef.current.completed) {
      announcedRef.current.completed = true;
      toast.success("Trip complete");
    }
  }, [active?.phase, active?.driver?.id, active?.driver?.name, active?.driver?.vehicle, active?.driver?.plate, active]);

  // After completion → receipt.
  React.useEffect(() => {
    if (!active) return;
    if (active.phase !== "completed") return;
    const t = window.setTimeout(() => router.push("/ride/complete"), 900);
    return () => window.clearTimeout(t);
  }, [active?.phase, active, router]);

  // Fetch the driver's road-following approach route once the trip starts. From a random
  // nearby point (~750–1100 m) to pickup, so the driver follows real streets instead of
  // flying across the map.
  React.useEffect(() => {
    if (!active) return;
    if (active.pickupRoute) return;
    if (!active.pickup) return;
    if (active.phase === "completed" || active.phase === "in_progress" || active.phase === "driver_arrived") return;

    const angle = Math.random() * Math.PI * 2;
    const radiusDeg = 0.007 + Math.random() * 0.003;
    const start: [number, number] = [
      active.pickup.lng + Math.cos(angle) * radiusDeg,
      active.pickup.lat + Math.sin(angle) * radiusDeg,
    ];
    const end: [number, number] = [active.pickup.lng, active.pickup.lat];

    let cancelled = false;
    void fetch("/api/v1/route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pickup: start, dropoff: end }),
    })
      .then((r) => r.json())
      .then((data: { geometry?: { type: "LineString"; coordinates: [number, number][] } }) => {
        if (cancelled) return;
        if (data?.geometry?.coordinates && data.geometry.coordinates.length >= 2) {
          dispatch({ type: "SET_PICKUP_ROUTE", route: data.geometry });
        }
      })
      .catch(() => {
        /* fallback curve will be used inside the simulation hook */
      });
    return () => {
      cancelled = true;
    };
  }, [active?.id, active?.pickup?.lng, active?.pickup?.lat, active?.pickupRoute, active?.phase, dispatch, active]);

  const pickup = active?.pickup;
  const dropoff = active?.dropoff;
  const pickupLL = pickup ? ([pickup.lng, pickup.lat] as [number, number]) : undefined;
  const dropoffLL = dropoff ? ([dropoff.lng, dropoff.lat] as [number, number]) : undefined;

  // Driver simulation (client-side; doesn't need a WS server).
  const onDriverLocation = React.useCallback(
    (pos: [number, number]) => {
      dispatch({ type: "SET_DRIVER_POSITION", position: pos });
    },
    [dispatch],
  );
  const onPickupArrived = React.useCallback(() => {
    dispatch({ type: "SET_PHASE", phase: "driver_arrived" });
  }, [dispatch]);
  const onTripCompleted = React.useCallback(() => {
    dispatch({ type: "COMPLETE_TRIP" });
  }, [dispatch]);

  const sim = useTripSimulation({
    phase: active?.phase,
    pickup: pickupLL,
    dropoff: dropoffLL,
    route: active?.route,
    pickupRoute: active?.pickupRoute,
    onDriverLocation,
    onPickupArrived,
    onTripCompleted,
  });

  const handleStartRide = React.useCallback(() => {
    if (!active) return;
    dispatch({ type: "SET_PHASE", phase: "in_progress" });
    toast.message("Trip started — buckle up.");
  }, [active, dispatch]);

  const handleCancel = React.useCallback(() => {
    dispatch({ type: "CLEAR_ACTIVE" });
    toast.message("Ride canceled.");
    router.replace("/ride/book");
  }, [dispatch, router]);

  const fallbackCenter = (): [number, number] => {
    const c = readUserLocationCache();
    if (c) return [c.lng, c.lat];
    return [FALLBACK_LOCATION.lng, FALLBACK_LOCATION.lat];
  };

  const followDriver = !!active?.driverPosition && (active.phase === "driver_en_route" || active.phase === "in_progress");

  const center: [number, number] = active?.driverPosition
    ? active.driverPosition
    : pickupLL ?? fallbackCenter();

  const showIdleDriversOnMap =
    !!active &&
    (active.phase === "finding" || active.phase === "matched") &&
    !active.driverPosition &&
    !!pickupLL;

  const nearbyDecoys = React.useMemo(() => {
    if (!showIdleDriversOnMap || !pickupLL) return undefined;
    return mockNearbyVehiclePositions(pickupLL);
  }, [showIdleDriversOnMap, pickupLL?.[0], pickupLL?.[1]]);

  if (!hydrated) {
    return (
      <div className="flex h-dvh items-center justify-center bg-zinc-950">
        <Loader2 className="size-8 animate-spin text-emerald-500" aria-hidden />
      </div>
    );
  }
  if (!active) {
    return (
      <div className="flex h-dvh items-center justify-center bg-zinc-950 text-sm text-zinc-400">
        Redirecting…
      </div>
    );
  }

  return (
    <div className="relative flex h-dvh flex-col">
      <div className="relative flex-1">
        <MapView
          className="absolute inset-0 h-full w-full"
          center={center}
          zoom={active.phase === "in_progress" ? 14.3 : 14.4}
          pickup={pickupLL}
          dropoff={dropoffLL}
          driver={active.driverPosition}
          route={active.phase === "in_progress" ? active.route : undefined}
          pickupRoute={
            active.phase === "matched" || active.phase === "driver_en_route"
              ? active.pickupRoute
              : undefined
          }
          routeFitMode={active.phase === "in_progress" ? "once" : "never"}
          followCenter={followDriver}
          nearbyVehicles={nearbyDecoys}
        />
        <RiderHeader title={phaseHeading(active.phase)} backHref="/ride/book" />
      </div>

      <div className="z-10 p-3">
        <LiveSheet
          phase={active.phase}
          driverName={active.driver?.name}
          driverVehicle={active.driver?.vehicle}
          driverPlate={active.driver?.plate}
          driverRating={active.driver?.rating}
          driverTrips={active.driver?.trips}
          dropoffLabel={dropoff?.label}
          fareTotal={active.fare?.total}
          simLeg={sim.leg}
          simRemainingMs={sim.remainingMs}
          tripDurationS={active.durationS}
          onStartRide={handleStartRide}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}

function LiveSheet({
  phase,
  driverName,
  driverVehicle,
  driverPlate,
  driverRating,
  driverTrips,
  dropoffLabel,
  fareTotal,
  simLeg,
  simRemainingMs,
  tripDurationS,
  onStartRide,
  onCancel,
}: {
  phase: string;
  driverName?: string;
  driverVehicle?: string;
  driverPlate?: string;
  driverRating?: number;
  driverTrips?: number;
  dropoffLabel?: string;
  fareTotal?: number;
  simLeg: string;
  simRemainingMs: number;
  tripDurationS?: number;
  onStartRide: () => void;
  onCancel: () => void;
}) {
  const etaSec = Math.max(0, Math.round(simRemainingMs / 1000));
  const etaLabel = etaSec < 60 ? `${etaSec} sec` : `${Math.ceil(etaSec / 60)} min`;

  let heading = "Your ride";
  let subtitle: React.ReactNode = null;

  switch (phase) {
    case "finding":
      heading = "Finding a nearby driver…";
      subtitle = <p className="text-sm text-zinc-500">Matching with the closest available partner.</p>;
      break;
    case "matched":
      heading = driverName ? `${driverName} accepted your ride` : "Driver assigned";
      subtitle = <p className="text-sm text-zinc-400">Heading to your pickup…</p>;
      break;
    case "driver_en_route":
      heading = simLeg === "pickup_leg" && simRemainingMs > 0 ? `Arriving in ${etaLabel}` : "Driver is on the way";
      break;
    case "driver_arrived":
      heading = "Your driver has arrived";
      subtitle = (
        <p className="text-sm text-zinc-400">
          Look for {driverVehicle ?? "the vehicle"}
          {driverPlate ? ` · ${driverPlate}` : ""}
        </p>
      );
      break;
    case "in_progress":
      heading =
        simLeg === "trip_leg" && simRemainingMs > 0
          ? `Heading to ${dropoffLabel ?? "destination"} — ETA ${etaLabel}`
          : `Heading to ${dropoffLabel ?? "destination"}`;
      break;
    case "completed":
      heading = "Trip complete";
      break;
  }

  return (
    <RiderBottomSheet>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="text-base font-semibold text-white">{heading}</div>
          {subtitle}
        </div>
        {phase === "finding" ? (
          <div className="flex gap-1 pt-2" aria-hidden>
            <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:0ms]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:120ms]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:240ms]" />
          </div>
        ) : null}
      </div>

      {driverName && phase !== "finding" ? (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-zinc-900 px-3 py-3">
          <AvatarCircle name={driverName} className="h-12 w-12" />
          <div className="flex-1 min-w-0">
            <div className="truncate text-base font-semibold text-white">{driverName}</div>
            <div className="truncate text-sm text-zinc-400">
              {driverVehicle ?? "—"}
              {driverPlate ? ` · ${driverPlate}` : ""}
            </div>
            <div className="text-xs text-zinc-500">
              {driverRating ? `${driverRating.toFixed(2)} ★` : ""}
              {driverTrips ? ` · ${driverTrips.toLocaleString()} trips` : ""}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              aria-label="Call driver"
              className="grid size-10 place-items-center rounded-full bg-zinc-800 text-zinc-200 ring-1 ring-white/10"
              onClick={() => toast.message("Calling driver (demo)")}
            >
              <Phone className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Message driver"
              className="grid size-10 place-items-center rounded-full bg-zinc-800 text-zinc-200 ring-1 ring-white/10"
              onClick={() => toast.message("Chat opened (demo)")}
            >
              <MessageCircle className="size-4" />
            </button>
          </div>
        </div>
      ) : null}

      {phase === "driver_arrived" ? (
        <button
          type="button"
          onClick={onStartRide}
          className="mt-4 w-full rounded-2xl bg-white py-4 text-base font-semibold text-black shadow-lg"
        >
          Start ride
        </button>
      ) : null}

      {phase === "in_progress" ? (
        <div className="mt-4 rounded-2xl bg-zinc-900 px-3 py-3 text-sm text-zinc-300">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Trip ETA</span>
            <span className="font-medium text-white">{etaLabel}</span>
          </div>
          {tripDurationS ? (
            <div className="mt-1 flex items-center justify-between">
              <span className="text-zinc-400">Original estimate</span>
              <span className="text-zinc-300">~{Math.max(1, Math.round(tripDurationS / 60))} min</span>
            </div>
          ) : null}
          {typeof fareTotal === "number" ? (
            <div className="mt-1 flex items-center justify-between">
              <span className="text-zinc-400">Estimated fare</span>
              <span className="text-zinc-300">${fareTotal.toFixed(2)}</span>
            </div>
          ) : null}
        </div>
      ) : null}

      {phase === "completed" ? <div className="mt-3 text-sm text-zinc-300">Opening receipt…</div> : null}

      {phase === "finding" || phase === "matched" || phase === "driver_en_route" ? (
        <button
          type="button"
          onClick={onCancel}
          className="mt-3 w-full rounded-2xl border border-white/10 bg-transparent py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-900"
        >
          Cancel ride
        </button>
      ) : null}

      <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
        <span className="inline-flex items-center gap-1">
          <Shield className="size-3.5" /> Safety toolkit
        </span>
        <Link href="/ride/book" className="text-emerald-400">
          Back to booking
        </Link>
      </div>
    </RiderBottomSheet>
  );
}

function phaseHeading(phase: string | undefined) {
  switch (phase) {
    case "finding":
      return "Matching";
    case "matched":
      return "Driver assigned";
    case "driver_en_route":
      return "Driver en route";
    case "driver_arrived":
      return "Driver arrived";
    case "in_progress":
      return "On trip";
    case "completed":
      return "Trip complete";
    default:
      return "Ride";
  }
}
