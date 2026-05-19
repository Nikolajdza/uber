"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { RiderHeader } from "@/components/rider/RiderHeader";
import { useRiderTrip } from "@/features/rides/hooks/use-rider-trip";
import type { PlaceSuggestion } from "@/lib/places-mock";
import { usePlaceSearch } from "@/features/rides/api/use-place-search";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";

function RideSearchInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forParam = searchParams.get("for");
  const forPickup = forParam === "pickup";

  const { dispatch } = useRiderTrip();
  const [q, setQ] = React.useState("");
  const debounced = useDebouncedValue(q, 220);
  const { data: results = [], isFetching, isPending } = usePlaceSearch(debounced);

  function pick(place: PlaceSuggestion) {
    const point = { ...place.point, label: place.title };
    if (forPickup) {
      dispatch({ type: "SET_PICKUP", point });
    } else {
      dispatch({ type: "SET_DROPOFF", point });
    }
    router.push("/ride/book");
  }

  const title = forPickup ? "Pickup" : "Where to?";
  const inputLabel = forPickup ? "Search pickup" : "Search destination";

  return (
    <div className="relative flex min-h-dvh flex-col bg-black">
      <div className="border-b border-white/10 px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <RiderHeader title={title} backHref="/ride/book" />
        <label className="mt-14 block text-xs text-zinc-400" htmlFor="q">
          {inputLabel}
        </label>
        <Input
          id="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus
          placeholder={forPickup ? "Address, place name…" : "Where to?"}
          className="mt-2 rounded-2xl border-white/10 bg-zinc-950 text-white placeholder:text-zinc-500"
        />
        <p className="mt-2 text-xs text-zinc-500">
          Type to filter suggestions, or tap a row. Results are demo data (Belgrade + sample US points).
        </p>
      </div>
      <ul className="flex-1 divide-y divide-white/10 px-2">
        {isFetching || isPending
          ? Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="py-4">
                <Skeleton className="h-4 w-[65%] bg-zinc-800" />
                <Skeleton className="mt-2 h-3 w-[40%] bg-zinc-800" />
              </li>
            ))
          : results.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => pick(p)}
                  className="flex w-full flex-col items-start py-4 text-left"
                >
                  <span className="text-[15px] font-medium">{p.title}</span>
                  <span className="text-sm text-zinc-400">{p.subtitle}</span>
                </button>
              </li>
            ))}
      </ul>
      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Link href="/ride/book" className="text-sm text-emerald-400">
          ← Back to booking
        </Link>
      </div>
    </div>
  );
}

function SearchFallback() {
  return (
    <div className="flex min-h-dvh flex-col bg-black">
      <div className="px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <RiderHeader title="Search" backHref="/ride/book" />
      </div>
      <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">Loading…</div>
    </div>
  );
}

export default function RideSearchPage() {
  return (
    <Suspense fallback={<SearchFallback />}>
      <RideSearchInner />
    </Suspense>
  );
}
