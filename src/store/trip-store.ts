"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createTripId } from "@/lib/trip-id";
import { pickDriver } from "@/lib/drivers-mock";
import type {
  ActiveTrip,
  DraftTrip,
  GeoPoint,
  LineString,
  ProductId,
  TripPhase,
} from "@/types/rider";

const STORAGE_KEY = "rider_trip_state_v1";

export type TripStored = {
  draft: DraftTrip;
  active?: ActiveTrip;
};

type Action =
  | { type: "RESET_DRAFT" }
  | { type: "SET_PICKUP"; point: GeoPoint }
  | { type: "SET_DROPOFF"; point: GeoPoint }
  | { type: "CLEAR_PICKUP" }
  | { type: "CLEAR_DROPOFF" }
  | { type: "SET_PRODUCT"; productId: ProductId }
  | {
      type: "SET_ROUTE";
      distanceM: number;
      durationS: number;
      route: LineString;
    }
  | { type: "START_FINDING"; fare?: ActiveTrip["fare"] }
  | { type: "SET_PHASE"; phase: TripPhase }
  | { type: "SET_DRIVER_POSITION"; position: [number, number] }
  | { type: "SET_PICKUP_ROUTE"; route: LineString }
  | { type: "SET_FARE"; fare: ActiveTrip["fare"] }
  | { type: "COMPLETE_TRIP"; finalFare?: ActiveTrip["fare"] }
  | { type: "CLEAR_ACTIVE" }
  | { type: "HYDRATE"; payload: TripStored };

function reduce(state: TripStored, action: Action): TripStored {
  switch (action.type) {
    case "HYDRATE":
      return action.payload;
    case "RESET_DRAFT":
      return { draft: {}, active: state.active };
    case "SET_PICKUP":
      return { ...state, draft: { ...state.draft, pickup: action.point } };
    case "SET_DROPOFF":
      return { ...state, draft: { ...state.draft, dropoff: action.point } };
    case "CLEAR_PICKUP": {
      const next = { ...state.draft };
      delete next.pickup;
      delete next.route;
      delete next.distanceM;
      delete next.durationS;
      return { ...state, draft: next };
    }
    case "CLEAR_DROPOFF": {
      const next = { ...state.draft };
      delete next.dropoff;
      delete next.route;
      delete next.distanceM;
      delete next.durationS;
      return { ...state, draft: next };
    }
    case "SET_PRODUCT":
      return { ...state, draft: { ...state.draft, productId: action.productId } };
    case "SET_ROUTE":
      return {
        ...state,
        draft: {
          ...state.draft,
          distanceM: action.distanceM,
          durationS: action.durationS,
          route: action.route,
        },
      };
    case "START_FINDING": {
      const id = createTripId();
      const active: ActiveTrip = {
        id,
        phase: "finding",
        createdAt: new Date().toISOString(),
        pickup: state.draft.pickup,
        dropoff: state.draft.dropoff,
        productId: state.draft.productId,
        distanceM: state.draft.distanceM,
        durationS: state.draft.durationS,
        route: state.draft.route,
        fare: action.fare,
      };
      return { draft: {}, active };
    }
    case "SET_PHASE": {
      if (!state.active) return state;
      const driver =
        action.phase === "matched"
          ? (state.active.driver ?? pickDriver(state.active.id))
          : state.active.driver;
      return {
        ...state,
        active: { ...state.active, phase: action.phase, driver },
      };
    }
    case "SET_DRIVER_POSITION":
      if (!state.active) return state;
      return {
        ...state,
        active: { ...state.active, driverPosition: action.position },
      };
    case "SET_PICKUP_ROUTE":
      if (!state.active) return state;
      return {
        ...state,
        active: { ...state.active, pickupRoute: action.route },
      };
    case "SET_FARE":
      if (!state.active) return state;
      return { ...state, active: { ...state.active, fare: action.fare } };
    case "COMPLETE_TRIP":
      if (!state.active) return state;
      return {
        ...state,
        active: {
          ...state.active,
          phase: "completed",
          finalFare: action.finalFare ?? state.active.fare,
        },
      };
    case "CLEAR_ACTIVE":
      return { draft: state.draft, active: undefined };
    default:
      return state;
  }
}

type TripStore = TripStored & {
  dispatch: (action: Action) => void;
};

export const useTripStore = create<TripStore>()(
  persist(
    (set, get) => ({
      draft: {},
      active: undefined,
      dispatch: (action) => {
        const next = reduce(
          { draft: get().draft, active: get().active },
          action,
        );
        set(next);
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => sessionStorage),
      /** Persist booking state but drop high-frequency driverPosition (smooth animation re-writes it). */
      partialize: (s) => ({
        draft: s.draft,
        active: s.active
          ? { ...s.active, driverPosition: undefined as [number, number] | undefined }
          : undefined,
      }),
      /** Avoid useSyncExternalStore getServerSnapshot loops with Next SSR + persist. */
      skipHydration: true,
    },
  ),
);
