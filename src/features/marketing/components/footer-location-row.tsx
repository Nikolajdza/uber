"use client";

import { Globe, MapPin, Loader2 } from "lucide-react";
import { useUserLocation } from "@/hooks/use-user-location";

export function FooterLocationRow() {
  const geo = useUserLocation();
  const cityLine = geo.label || "…";

  return (
    <div className="flex flex-wrap gap-6 text-sm text-neutral-300">
      <span className="inline-flex items-center gap-2">
        <Globe className="size-4 shrink-0" aria-hidden />
        English
      </span>
      <span className="inline-flex items-center gap-2">
        {geo.status === "loading" && !geo.label ? (
          <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
        ) : (
          <MapPin className="size-4 shrink-0" aria-hidden />
        )}
        {cityLine}
      </span>
    </div>
  );
}
