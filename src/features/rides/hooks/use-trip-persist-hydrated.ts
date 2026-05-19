"use client";

import * as React from "react";
import { useTripStore } from "@/store/trip-store";

/**
 * Zustand `persist` with `skipHydration: true` starts as empty draft until
 * `rehydrate()` finishes. Guards that read draft must wait for this.
 *
 * Never touches `persist` during the initial render (SSR-safe).
 */
export function useTripPersistHydrated(): boolean {
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    const persist = useTripStore.persist;
    if (!persist || typeof persist.hasHydrated !== "function") {
      setHydrated(true);
      return;
    }
    if (persist.hasHydrated()) setHydrated(true);
    return persist.onFinishHydration(() => {
      setHydrated(true);
    });
  }, []);

  return hydrated;
}
