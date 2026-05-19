"use client";

import * as React from "react";
import { useTripStore } from "@/store/trip-store";

/** Back-compat hook for existing passenger ride screens. */
export function useRiderTrip() {
  const draft = useTripStore((s) => s.draft);
  const active = useTripStore((s) => s.active);
  const dispatch = useTripStore((s) => s.dispatch);

  return React.useMemo(
    () => ({
      state: { draft, active },
      dispatch,
    }),
    [draft, active, dispatch],
  );
}
