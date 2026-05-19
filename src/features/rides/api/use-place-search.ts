"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-keys";
import type { PlaceSuggestion } from "@/lib/places-mock";

type Bias = { lat: number; lng: number } | undefined;

export function usePlaceSearch(q: string, bias?: Bias) {
  const biasKey = bias ? `${bias.lat.toFixed(3)},${bias.lng.toFixed(3)}` : "";
  return useQuery({
    queryKey: [...queryKeys.places(q), biasKey],
    queryFn: async () => {
      const params = new URLSearchParams({ q });
      if (bias) {
        params.set("lat", String(bias.lat));
        params.set("lng", String(bias.lng));
      }
      const res = await fetch(`/api/v1/places/search?${params.toString()}`);
      const data = (await res.json()) as { results: PlaceSuggestion[] };
      return data.results;
    },
    staleTime: 60_000,
    placeholderData: (previousData) => previousData,
  });
}
