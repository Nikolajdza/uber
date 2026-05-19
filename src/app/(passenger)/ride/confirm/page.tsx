"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RiderBottomSheet } from "@/components/rider/RiderBottomSheet";
import { RiderHeader } from "@/components/rider/RiderHeader";
import { getProduct } from "@/lib/products";
import { useRiderTrip } from "@/features/rides/hooks/use-rider-trip";
import { useTripPersistHydrated } from "@/features/rides/hooks/use-trip-persist-hydrated";
import type { FareBreakdown } from "@/types/rider";

export default function RideConfirmPage() {
  const router = useRouter();
  const hydrated = useTripPersistHydrated();
  const { state, dispatch } = useRiderTrip();
  const d = state.draft;
  const productId = d.productId;
  const [fare, setFare] = React.useState<FareBreakdown | null>(null);

  React.useEffect(() => {
    if (!hydrated) return;
    // If an active trip exists (just requested or stale from a previous tab), resume on /ride/live
    // and skip the estimate fetch. This both avoids the redirect-race with START_FINDING and the
    // "stuck on confirm" case when the draft is cleared.
    if (state.active) {
      router.replace("/ride/live");
      return;
    }
    if (!d.pickup || !d.dropoff || !d.distanceM || !d.durationS || !productId) {
      router.replace("/ride/book");
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/v1/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          distanceM: d.distanceM,
          durationS: d.durationS,
          productId,
        }),
      });
      const data = (await res.json()) as { fare: FareBreakdown };
      if (!cancelled) setFare(data.fare);
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, state.active, d.distanceM, d.durationS, d.dropoff, d.pickup, productId, router]);

  const product = productId ? getProduct(productId) : undefined;

  function requestRide() {
    if (!fare || !productId) return;
    void fetch("/api/v1/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pickup: d.pickup,
        dropoff: d.dropoff,
        productId,
        distanceM: d.distanceM,
        durationS: d.durationS,
      }),
    }).catch(() => {
      /* mock backend; ignore */
    });
    dispatch({ type: "START_FINDING", fare });
    toast.message(`Requested ${product?.name ?? "ride"}`, {
      description: "Looking for a nearby driver…",
    });
    router.push("/ride/live");
  }

  return (
    <div className="flex min-h-dvh flex-col bg-black">
      <div className="px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <RiderHeader title="Confirm pickup" backHref="/ride/choose" />
      </div>
      <div className="flex-1 px-3">
        {!hydrated ? (
          <div className="mt-4 rounded-2xl bg-zinc-950 px-4 py-3 text-sm text-zinc-400 ring-1 ring-white/10">
            Restoring your trip…
          </div>
        ) : null}
        <div className="rounded-2xl bg-zinc-950 p-4 ring-1 ring-white/10">
          <div className="text-sm text-zinc-400">Selected</div>
          <div className="mt-1 text-xl font-semibold">{product?.name ?? "—"}</div>
          <div className="mt-4 space-y-2 text-sm">
            <Row label="Pickup" value={d.pickup?.label ?? "—"} />
            <Row label="Dropoff" value={d.dropoff?.label ?? "—"} />
            <Row
              label="Trip"
              value={
                d.distanceM && d.durationS
                  ? `${(d.distanceM / 1000).toFixed(1)} km · ${Math.round(d.durationS / 60)} min`
                  : "—"
              }
            />
          </div>
        </div>
      </div>
      <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <RiderBottomSheet>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs text-zinc-400">Estimated total</div>
              <div className="text-3xl font-semibold">
                {fare ? `$${fare.total.toFixed(2)}` : "…"}
              </div>
            </div>
            <div className="text-right text-xs text-zinc-500">
              Includes fees
              <br />
              <Link className="text-emerald-400" href="/legal">
                Fare details
              </Link>
            </div>
          </div>
          {fare ? (
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-zinc-400">
              <span>Base</span>
              <span className="text-right text-zinc-200">${fare.base.toFixed(2)}</span>
              <span>Distance</span>
              <span className="text-right text-zinc-200">${fare.distance.toFixed(2)}</span>
              <span>Time</span>
              <span className="text-right text-zinc-200">${fare.time.toFixed(2)}</span>
              <span>Service</span>
              <span className="text-right text-zinc-200">${fare.service.toFixed(2)}</span>
            </div>
          ) : null}
          <button
            type="button"
            disabled={!fare}
            onClick={requestRide}
            className="mt-4 w-full rounded-2xl bg-white py-4 text-base font-semibold text-black disabled:opacity-40"
          >
            Request {product?.name ?? "ride"}
          </button>
        </RiderBottomSheet>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="text-zinc-500">{label}</div>
      <div className="text-right font-medium text-white">{value}</div>
    </div>
  );
}
