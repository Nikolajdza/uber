"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useTripStore } from "@/store/trip-store";
import { useUserLocation } from "@/hooks/use-user-location";
import { FALLBACK_LOCATION } from "@/lib/user-location-cache";
import { mockNearbyVehiclePositions } from "@/lib/mock-nearby-vehicles";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MapView = dynamic(() => import("@/features/map").then((m) => m.MapView), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[240px] w-full animate-pulse items-center justify-center rounded-3xl bg-neutral-200 text-sm text-neutral-500">
      Loading map…
    </div>
  ),
});

/**
 * Home hero preview: pickup / dropoff pins + demo “taxis nearby” (no backend).
 */
export function MarketingHomeMiniMap() {
  const pickup = useTripStore((s) => s.draft.pickup);
  const dropoff = useTripStore((s) => s.draft.dropoff);
  const geo = useUserLocation();

  const center: [number, number] = React.useMemo(() => {
    if (pickup) return [pickup.lng, pickup.lat];
    if (geo.coords) return geo.coords;
    return [FALLBACK_LOCATION.lng, FALLBACK_LOCATION.lat];
  }, [pickup?.lng, pickup?.lat, geo.coords?.[0], geo.coords?.[1]]);

  const nearby = React.useMemo(() => mockNearbyVehiclePositions(center), [center[0], center[1]]);

  const pickupLL = pickup ? ([pickup.lng, pickup.lat] as [number, number]) : undefined;
  const dropoffLL = dropoff ? ([dropoff.lng, dropoff.lat] as [number, number]) : undefined;

  return (
    <div className="relative flex aspect-[4/3] flex-col overflow-hidden rounded-3xl shadow-inner ring-1 ring-black/10 md:aspect-square md:max-h-[520px]">
      <MapView
        className="absolute inset-0 h-full min-h-[240px] w-full rounded-3xl"
        center={center}
        zoom={13.2}
        pickup={pickupLL}
        dropoff={dropoffLL}
        nearbyVehicles={nearby}
        mapStyle="carto-light"
        routeFitMode="never"
      />
      <div className="pointer-events-none absolute left-3 top-3 z-10 max-w-[min(100%-1.5rem,220px)] rounded-xl bg-white/90 px-3 py-2 text-xs text-neutral-800 shadow-md backdrop-blur-sm">
        <div className="font-semibold text-neutral-950">Live area</div>
        <div className="mt-0.5 leading-snug text-neutral-600">
          Orange dots = nearby drivers (demo). Set pickup & dropoff on the left, then{" "}
          <span className="font-medium text-neutral-900">See prices</span>.
        </div>
      </div>
      <div className="pointer-events-auto mt-auto flex items-center justify-between gap-3 border-t border-black/10 bg-white/85 px-4 py-3 backdrop-blur-md md:px-5 md:py-4">
        <span className="text-sm font-semibold text-neutral-950">Ready to travel?</span>
        <Link
          href="/ride/book"
          className={cn(
            buttonVariants({ size: "sm" }),
            "shrink-0 rounded-full bg-black text-white hover:bg-neutral-900",
          )}
        >
          Continue
        </Link>
      </div>
    </div>
  );
}
