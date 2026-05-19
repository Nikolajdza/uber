"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { AvatarCircle } from "@/components/rider/AvatarCircle";
import { RiderHeader } from "@/components/rider/RiderHeader";
import { useRiderTrip } from "@/features/rides/hooks/use-rider-trip";

const MapView = dynamic(() => import("@/features/map").then((m) => m.MapView), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-zinc-900" />,
});

export default function RideCompletePage() {
  const router = useRouter();
  const { state, dispatch } = useRiderTrip();
  const active = state.active;
  const [rating, setRating] = React.useState<number | null>(null);
  const [tip, setTip] = React.useState<number>(0);

  React.useEffect(() => {
    if (!active || active.phase !== "completed") {
      router.replace("/");
    }
  }, [active, router]);

  if (!active || active.phase !== "completed") return null;

  const fare = active.finalFare ?? active.fare;
  const totalWithTip = fare ? fare.total + tip : 0;
  const pickup = active.pickup;
  const dropoff = active.dropoff;
  const pickupLL = pickup ? ([pickup.lng, pickup.lat] as [number, number]) : undefined;
  const dropoffLL = dropoff ? ([dropoff.lng, dropoff.lat] as [number, number]) : undefined;
  const center: [number, number] = pickupLL ?? dropoffLL ?? [20.4489, 44.7866];

  return (
    <div className="relative flex min-h-dvh flex-col bg-black text-white">
      <div className="relative h-[32dvh] min-h-[220px] w-full overflow-hidden">
        <MapView
          className="absolute inset-0 h-full w-full"
          center={center}
          zoom={12}
          pickup={pickupLL}
          dropoff={dropoffLL}
          route={active.route}
          routeFitMode="once"
          mapStyle="carto-dark"
        />
        <RiderHeader title="Trip receipt" backHref="/" />
      </div>

      <div className="flex flex-1 flex-col px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="-mt-4 rounded-3xl bg-zinc-950 p-5 ring-1 ring-white/10 shadow-xl">
          <div className="text-xs uppercase tracking-wide text-zinc-500">Trip total</div>
          <div className="mt-1 text-4xl font-semibold">
            {fare ? `$${totalWithTip.toFixed(2)}` : "—"}
          </div>
          {tip > 0 && fare ? (
            <div className="mt-1 text-xs text-zinc-500">
              Fare ${fare.total.toFixed(2)} + tip ${tip.toFixed(2)}
            </div>
          ) : null}

          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <Stat label="Distance" value={active.distanceM ? `${(active.distanceM / 1000).toFixed(1)} km` : "—"} />
            <Stat
              label="Duration"
              value={active.durationS ? `${Math.max(1, Math.round(active.durationS / 60))} min` : "—"}
            />
            <Stat label="From" value={pickup?.label ?? "—"} />
            <Stat label="To" value={dropoff?.label ?? "—"} />
          </div>
        </div>

        {active.driver ? (
          <div className="mt-3 flex items-center gap-3 rounded-2xl bg-zinc-950 p-4 ring-1 ring-white/10">
            <AvatarCircle name={active.driver.name} className="h-12 w-12" />
            <div className="flex-1 min-w-0">
              <div className="truncate text-base font-semibold">{active.driver.name}</div>
              <div className="truncate text-sm text-zinc-400">
                {active.driver.vehicle} · {active.driver.plate}
              </div>
            </div>
            <div className="text-right text-xs text-zinc-500">
              {active.driver.rating.toFixed(2)} ★
              <br />
              {active.driver.trips.toLocaleString()} trips
            </div>
          </div>
        ) : null}

        <div className="mt-3 rounded-2xl bg-zinc-950 p-4 ring-1 ring-white/10">
          <div className="text-sm font-medium">Rate your trip</div>
          <div className="mt-3 flex justify-between gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`Rate ${n} stars`}
                className={`flex h-12 flex-1 items-center justify-center rounded-2xl ring-1 transition ${
                  rating && n <= rating
                    ? "bg-amber-400 text-black ring-amber-400"
                    : "bg-zinc-900 text-zinc-300 ring-white/10 hover:bg-zinc-800"
                }`}
              >
                <Star className={`size-5 ${rating && n <= rating ? "fill-black" : ""}`} />
              </button>
            ))}
          </div>
        </div>

        {fare ? (
          <div className="mt-3 rounded-2xl bg-zinc-950 p-4 ring-1 ring-white/10">
            <div className="text-sm font-medium">Add a tip</div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[0, 1, 2, 5].map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setTip(amount)}
                  className={`rounded-2xl py-3 text-sm font-semibold ring-1 transition ${
                    tip === amount
                      ? "bg-white text-black ring-white"
                      : "bg-zinc-900 text-zinc-300 ring-white/10 hover:bg-zinc-800"
                  }`}
                >
                  {amount === 0 ? "No tip" : `$${amount}`}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-4 space-y-2">
          <button
            type="button"
            className="w-full rounded-2xl bg-white py-4 text-base font-semibold text-black shadow-lg"
            onClick={() => {
              dispatch({ type: "CLEAR_ACTIVE" });
              router.push("/");
            }}
          >
            Done
          </button>
          <Link href="/activity" className="block text-center text-sm text-emerald-400">
            View trip in Activity
          </Link>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="text-xs uppercase tracking-wide text-zinc-500">{label}</div>
      <div className="mt-0.5 truncate text-sm text-zinc-100">{value}</div>
    </div>
  );
}
