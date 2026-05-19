export type LineString = {
  type: "LineString";
  coordinates: [number, number][];
};

export type TripPhase =
  | "draft"
  | "finding"
  | "matched"
  | "driver_en_route"
  | "driver_arrived"
  | "in_progress"
  | "completed";

export type ProductId = "uberx" | "comfort" | "green" | "xl";

export interface GeoPoint {
  lng: number;
  lat: number;
  label?: string;
}

export interface FareBreakdown {
  base: number;
  distance: number;
  time: number;
  service: number;
  total: number;
  currency: string;
}

export interface Product {
  id: ProductId;
  name: string;
  description: string;
  seats: number;
  etaMinutes: number;
  /** multiplier applied on top of base quote */
  multiplier: number;
}

export interface DraftTrip {
  pickup?: GeoPoint;
  dropoff?: GeoPoint;
  productId?: ProductId;
  distanceM?: number;
  durationS?: number;
  route?: LineString;
}

export interface DriverProfile {
  id: string;
  name: string;
  rating: number;
  trips: number;
  vehicle: string;
  plate: string;
  avatarUrl: string;
}

export interface ActiveTrip extends DraftTrip {
  id: string;
  phase: TripPhase;
  createdAt: string;
  driver?: DriverProfile;
  /** [lng, lat] */
  driverPosition?: [number, number];
  fare?: FareBreakdown;
  finalFare?: FareBreakdown;
  /** Driver's approach route to pickup (follows roads), from a nearby start point. */
  pickupRoute?: LineString;
}

export interface TripListItem {
  id: string;
  when: string;
  title: string;
  subtitle: string;
  price: string;
  status: "completed" | "canceled";
}

export type WsServerMessage =
  | {
      type: "driver_location";
      position: [number, number];
      heading: number;
    }
  | {
      type: "trip_event";
      event: "driver_arrived" | "trip_completed";
    };
