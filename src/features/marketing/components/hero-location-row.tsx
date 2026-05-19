"use client";

import { MapPin, Loader2 } from "lucide-react";
import { useUserLocation } from "@/hooks/use-user-location";

export function HeroLocationRow() {
  const geo = useUserLocation();
  const display =
    geo.status === "loading" && !geo.label ? "Locating your area…" : geo.label || "Locating your area…";

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-neutral-600">
      <MapPin className="size-4 shrink-0 text-neutral-900" aria-hidden />
      <span className="font-medium text-neutral-900">{display}</span>
      {geo.status === "loading" && !geo.label ? (
        <Loader2 className="size-4 animate-spin text-neutral-400" aria-hidden />
      ) : null}
      <button
        type="button"
        onClick={() => geo.refresh()}
        className="underline decoration-neutral-400 underline-offset-4 hover:text-neutral-900"
      >
        Refresh location
      </button>
    </div>
  );
}
