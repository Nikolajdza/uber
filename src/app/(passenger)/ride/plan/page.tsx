"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RiderBottomSheet } from "@/components/rider/RiderBottomSheet";
import { RiderHeader } from "@/components/rider/RiderHeader";
import { MOCK_PLACES } from "@/lib/places-mock";
import { useRiderTrip } from "@/features/rides/hooks/use-rider-trip";
import { useUserLocation } from "@/hooks/use-user-location";
import { FALLBACK_LOCATION } from "@/lib/user-location-cache";

const MapView = dynamic(() => import("@/features/map").then((m) => m.MapView), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-neutral-950" />,
});

function isGenericPickupLabel(label?: string) {
  if (!label) return true;
  const t = label.trim().toLowerCase();
  return t === "current location" || t.startsWith("locating your area");
}

export default function RidePlanPage() {
  const router = useRouter();
  const { state, dispatch } = useRiderTrip();
  const geo = useUserLocation();
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (geo.status !== "ready" || !geo.coords) return;
    const p = state.draft.pickup;
    if (p && !isGenericPickupLabel(p.label)) return;
    dispatch({
      type: "SET_PICKUP",
      point: { lng: geo.coords[0], lat: geo.coords[1], label: geo.label },
    });
  }, [geo.status, geo.coords, geo.label, state.draft.pickup?.label, state.draft.pickup?.lng, dispatch]);

  const pickup = state.draft.pickup;
  const dropoff = state.draft.dropoff;

  const center: [number, number] = pickup
    ? [pickup.lng, pickup.lat]
    : geo.coords ?? [FALLBACK_LOCATION.lng, FALLBACK_LOCATION.lat];

  async function computeRoute() {
    if (!pickup || !dropoff) {
      setError("Choose a destination from Search or pick a preset below.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pickup: [pickup.lng, pickup.lat],
          dropoff: [dropoff.lng, dropoff.lat],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Route failed");
      dispatch({
        type: "SET_ROUTE",
        distanceM: data.distanceM,
        durationS: data.durationS,
        route: data.geometry,
      });
      toast.success("Route ready — choose a ride.");
      router.push("/ride/choose");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Route failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex h-dvh flex-col">
      <div className="relative flex-1">
        <MapView
          className="absolute inset-0 h-full w-full"
          center={center}
          zoom={13}
          pickup={pickup ? [pickup.lng, pickup.lat] : undefined}
          dropoff={dropoff ? [dropoff.lng, dropoff.lat] : undefined}
          route={state.draft.route}
        />
        <RiderHeader title="Plan trip" backHref="/ride/book" />
      </div>
      <div className="z-10 p-3">
        <RiderBottomSheet>
          <div className="flex items-start justify-between gap-2 text-xs text-zinc-400">
            <span>
              {geo.status === "loading" ? "Locating pickup…" : `GPS: ${geo.source === "gps" ? "on" : geo.source}`}
            </span>
            <button type="button" className="font-medium text-emerald-400 hover:underline" onClick={() => geo.refresh()}>
              Refresh location
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-300">
            <div>
              <div className="font-semibold text-white">Pickup</div>
              <div className="mt-1 text-zinc-400">{pickup?.label ?? "—"}</div>
            </div>
            <Link href="/ride/search?for=pickup" className="text-xs font-medium text-emerald-400 hover:underline">
              Change
            </Link>
            <div className="basis-full sm:basis-auto">
              <div className="font-semibold text-white">Dropoff</div>
              <div className="mt-1 text-zinc-400">{dropoff?.label ?? "—"}</div>
            </div>
            <Link href="/ride/search?for=dropoff" className="text-xs font-medium text-emerald-400 hover:underline">
              Change
            </Link>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            Search filters demo places; map is optional for pin tweaks.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {MOCK_PLACES.slice(0, 5).map((p) => (
              <button
                key={p.id}
                type="button"
                className="rounded-full bg-zinc-900 px-3 py-2 text-xs ring-1 ring-white/10"
                onClick={() =>
                  dispatch({
                    type: "SET_DROPOFF",
                    point: { ...p.point, label: p.title },
                  })
                }
              >
                {p.title}
              </button>
            ))}
          </div>
          {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}
          <div className="mt-4 flex gap-2">
            <Link
              href="/ride/search?for=dropoff"
              className="flex flex-1 items-center justify-center rounded-2xl bg-zinc-900 py-3 text-sm font-semibold ring-1 ring-white/10"
            >
              Search
            </Link>
            <button
              type="button"
              disabled={loading}
              onClick={computeRoute}
              className="flex flex-1 items-center justify-center rounded-2xl bg-white py-3 text-sm font-semibold text-black disabled:opacity-50"
            >
              {loading ? "Routing…" : "See prices"}
            </button>
          </div>
        </RiderBottomSheet>
      </div>
    </div>
  );
}
