"use client";

import Link from "next/link";
import { Circle, Square, ChevronDown, Clock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTripStore } from "@/store/trip-store";
import { useUserLocation } from "@/hooks/use-user-location";

/**
 * Uber-style pickup / dropoff rows on the marketing home page (real links + store-backed labels).
 */
export function MarketingRideBookingCard() {
  const pickupLabel = useTripStore((s) => s.draft.pickup?.label);
  const dropoffLabel = useTripStore((s) => s.draft.dropoff?.label);
  const geo = useUserLocation();

  const pickupDisplay =
    pickupLabel && pickupLabel.trim().length > 0
      ? pickupLabel
      : geo.label && geo.status === "ready"
        ? geo.label
        : "Where should we pick you up?";
  const dropoffDisplay =
    dropoffLabel && dropoffLabel.trim().length > 0 ? dropoffLabel : "Where to?";

  return (
    <>
      <div className="relative mt-6 space-y-0">
        <div className="absolute bottom-4 left-[11px] top-10 w-px bg-neutral-300" aria-hidden />
        <Link href="/ride/search?for=pickup" className="relative block">
          <span className="sr-only">Pickup location</span>
          <div className="flex items-center gap-3 rounded-t-2xl border border-b-0 border-neutral-200 bg-neutral-100 px-4 py-3.5 transition hover:bg-neutral-200/60 md:py-4">
            <Circle className="size-2.5 shrink-0 fill-neutral-900 text-neutral-900" aria-hidden />
            <span className="min-w-0 flex-1 text-left text-base text-neutral-900">{pickupDisplay}</span>
          </div>
        </Link>
        <Link href="/ride/search?for=dropoff" className="relative block">
          <span className="sr-only">Dropoff location</span>
          <div className="flex items-center gap-3 rounded-b-2xl border border-neutral-200 bg-neutral-100 px-4 py-3.5 transition hover:bg-neutral-200/60 md:py-4">
            <Square className="size-2.5 shrink-0 fill-neutral-900 text-neutral-900" aria-hidden />
            <span className="min-w-0 flex-1 text-left text-base text-neutral-900">{dropoffDisplay}</span>
          </div>
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          href="/ride/book"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-12 rounded-xl bg-black px-8 text-base text-white hover:bg-neutral-900",
          )}
        >
          See prices
        </Link>
        <Link
          href="/ride/book"
          className="inline-flex w-max items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-2 text-sm font-medium text-neutral-900 shadow-sm transition hover:bg-neutral-100"
        >
          <Clock className="size-4" aria-hidden />
          Pickup now
          <ChevronDown className="size-4 opacity-60" aria-hidden />
        </Link>
      </div>
    </>
  );
}
