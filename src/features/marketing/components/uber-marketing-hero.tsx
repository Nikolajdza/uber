"use client";

import Link from "next/link";
import { HeroLocationRow } from "./hero-location-row";
import { MarketingHomeMiniMap } from "./marketing-home-mini-map";
import { InlineRideSearch } from "@/features/rides";

export function UberMarketingHero() {
  return (
    <section className="border-b border-neutral-200 bg-white text-neutral-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 md:grid-cols-2 md:gap-16 md:px-6 md:py-16">
        <div className="flex flex-col justify-center">
          <HeroLocationRow />
          <h1 className="text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            Go anywhere with Uber
          </h1>
          <p className="mt-3 max-w-md text-sm text-neutral-600 md:text-base">
            Search a pickup and destination right here — pickup defaults to your current location.
          </p>
          <InlineRideSearch variant="light" submitHref="/ride/choose" />
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/ride/plan"
              className="text-sm text-neutral-700 underline decoration-neutral-300 underline-offset-4"
            >
              Prefer picking on a map →
            </Link>
            <Link
              href="/login"
              className="text-sm text-neutral-700 underline decoration-neutral-300 underline-offset-4"
            >
              Log in to see your recent activity
            </Link>
          </div>
        </div>

        <div className="relative min-h-[280px] md:min-h-0">
          <MarketingHomeMiniMap />
        </div>
      </div>
    </section>
  );
}
