"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { RiderHeader } from "@/components/rider/RiderHeader";
import { RiderBottomSheet } from "@/components/rider/RiderBottomSheet";
import { PRODUCTS } from "@/lib/products";
import { useRiderTrip } from "@/features/rides/hooks/use-rider-trip";
import { useTripPersistHydrated } from "@/features/rides/hooks/use-trip-persist-hydrated";
import type { FareBreakdown, ProductId } from "@/types/rider";

const MapView = dynamic(() => import("@/features/map").then((m) => m.MapView), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-zinc-900" />,
});

const PRODUCT_ICONS: Record<ProductId, string> = {
  uberx: "🚗",
  comfort: "🚙",
  green: "🌿",
  xl: "🚐",
};

export default function RideChoosePage() {
  const router = useRouter();
  const hydrated = useTripPersistHydrated();
  const { state, dispatch } = useRiderTrip();
  const d = state.draft;
  const [quotes, setQuotes] = React.useState<Partial<Record<ProductId, FareBreakdown>>>({});
  const [loading, setLoading] = React.useState(true);
  const [selected, setSelected] = React.useState<ProductId>("uberx");

  React.useEffect(() => {
    if (!hydrated) return;
    // If an active trip already exists, resume it on the live screen instead of stalling here.
    if (state.active) {
      router.replace("/ride/live");
      return;
    }
    if (!d.distanceM || !d.durationS) {
      setLoading(false);
      router.replace("/ride/book");
      return;
    }
    let cancelled = false;
    (async () => {
      const entries = await Promise.all(
        PRODUCTS.map(async (p) => {
          const res = await fetch("/api/v1/estimate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              distanceM: d.distanceM,
              durationS: d.durationS,
              productId: p.id,
            }),
          });
          const data = (await res.json()) as { fare: FareBreakdown };
          return [p.id, data.fare] as const;
        }),
      );
      if (cancelled) return;
      const map: Partial<Record<ProductId, FareBreakdown>> = {};
      for (const [id, fare] of entries) map[id] = fare;
      setQuotes(map);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, state.active, d.distanceM, d.durationS, router]);

  function confirmAndNext() {
    dispatch({ type: "SET_PRODUCT", productId: selected });
    router.push("/ride/confirm");
  }

  const pickup = d.pickup;
  const dropoff = d.dropoff;
  const pickupLL = pickup ? ([pickup.lng, pickup.lat] as [number, number]) : undefined;
  const dropoffLL = dropoff ? ([dropoff.lng, dropoff.lat] as [number, number]) : undefined;
  const center: [number, number] = pickupLL ?? dropoffLL ?? [20.4489, 44.7866];

  return (
    <div className="relative flex h-dvh flex-col bg-black">
      <div className="relative h-[42dvh] min-h-[260px] w-full overflow-hidden">
        <MapView
          className="absolute inset-0 h-full w-full"
          center={center}
          zoom={12}
          pickup={pickupLL}
          dropoff={dropoffLL}
          route={d.route}
          routeFitMode="once"
          mapStyle="carto-dark"
        />
        <RiderHeader title="Choose a ride" backHref="/ride/book" />
      </div>

      <div className="relative -mt-6 flex flex-1 flex-col">
        <RiderBottomSheet className="flex flex-1 flex-col">
          <div className="mx-auto h-1.5 w-12 rounded-full bg-white/15" aria-hidden />

          <div className="mt-4 flex items-center justify-between text-sm">
            <div className="text-zinc-400">
              <div className="text-xs uppercase tracking-wide text-zinc-500">Route</div>
              <div className="mt-0.5 text-white">
                {d.distanceM ? `${(d.distanceM / 1000).toFixed(1)} km` : "—"} ·{" "}
                {d.durationS ? `${Math.round(d.durationS / 60)} min` : "—"}
              </div>
            </div>
            <Link href="/ride/book" className="text-emerald-400">
              Edit pickup
            </Link>
          </div>

          <ul className="mt-4 flex-1 space-y-2 overflow-y-auto">
            {PRODUCTS.map((p) => {
              const fare = quotes[p.id];
              const isSelected = selected === p.id;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(p.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-3 text-left ring-1 transition ${
                      isSelected
                        ? "bg-white text-black ring-white"
                        : "bg-zinc-900 text-white ring-white/10 hover:bg-zinc-800"
                    }`}
                  >
                    <span
                      className={`grid size-12 shrink-0 place-items-center rounded-xl text-2xl ${
                        isSelected ? "bg-black/10" : "bg-zinc-800"
                      }`}
                      aria-hidden
                    >
                      {PRODUCT_ICONS[p.id]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-base font-semibold">
                        {p.name}
                        {isSelected ? <Check className="size-4" aria-hidden /> : null}
                      </div>
                      <div className={`text-sm ${isSelected ? "text-black/70" : "text-zinc-400"}`}>
                        {p.description}
                      </div>
                      <div className={`text-xs ${isSelected ? "text-black/60" : "text-zinc-500"}`}>
                        {p.seats} seats · ETA ~{p.etaMinutes} min
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold">
                        {!hydrated || loading ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : fare ? (
                          `$${fare.total.toFixed(2)}`
                        ) : (
                          "—"
                        )}
                      </div>
                      <div className={`text-xs ${isSelected ? "text-black/60" : "text-zinc-500"}`}>USD</div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={confirmAndNext}
            disabled={!hydrated || loading || !quotes[selected]}
            className="mt-4 w-full rounded-2xl bg-white py-4 text-base font-semibold text-black shadow-lg disabled:opacity-50"
          >
            Choose {PRODUCTS.find((p) => p.id === selected)?.name ?? "ride"}
          </button>
        </RiderBottomSheet>
      </div>
    </div>
  );
}
