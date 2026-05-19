"use client";

import * as React from "react";
import Link from "next/link";
import { RiderHeader } from "@/components/rider/RiderHeader";
import { InlineRideSearch, useTripPersistHydrated } from "@/features/rides";

export default function RideBookPage() {
  const hydrated = useTripPersistHydrated();

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh flex-col bg-black">
        <div className="px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <RiderHeader title="Book a ride" backHref="/" />
        </div>
        <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">Loading…</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-black">
      <div className="px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <RiderHeader title="Book a ride" backHref="/" />
        <p className="mt-14 text-xs text-zinc-500">
          Pickup defaults to your location — change it any time. Type to search; tap a suggestion to select.
        </p>
      </div>

      <div className="flex-1 px-3 pb-10 pt-4">
        <InlineRideSearch variant="dark" submitHref="/ride/choose" submitLabel="See prices" />

        <Link
          href="/ride/plan"
          className="mt-6 flex w-full items-center justify-center rounded-2xl border border-white/15 bg-zinc-950 py-3 text-sm font-medium text-zinc-200 ring-1 ring-white/10 hover:bg-zinc-900"
        >
          Adjust on map
        </Link>
      </div>
    </div>
  );
}
