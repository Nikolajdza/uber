"use client";

import * as React from "react";
import Link from "next/link";
import { RiderHeader } from "@/components/rider/RiderHeader";
import type { TripListItem } from "@/types/rider";

export default function ActivityPage() {
  const [trips, setTrips] = React.useState<TripListItem[]>([]);

  React.useEffect(() => {
    void (async () => {
      const res = await fetch("/api/v1/trips/history");
      const data = (await res.json()) as { trips: TripListItem[] };
      setTrips(data.trips);
    })();
  }, []);

  return (
    <div className="relative min-h-dvh bg-black px-3 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Activity" backHref="/" />
      <div className="mt-16 space-y-2">
        {trips.map((t) => (
          <Link
            key={t.id}
            href="/ride/book"
            className="block rounded-2xl bg-zinc-950 px-4 py-4 ring-1 ring-white/10"
          >
            <div className="text-xs text-zinc-500">{t.when}</div>
            <div className="mt-1 text-base font-semibold">{t.title}</div>
            <div className="text-sm text-zinc-400">{t.subtitle}</div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-zinc-500">{t.status}</span>
              <span className="font-semibold">{t.price}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
