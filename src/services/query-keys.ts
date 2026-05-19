export const queryKeys = {
  me: ["me"] as const,
  places: (q: string) => ["places", q] as const,
  tripHistory: ["trip-history"] as const,
  route: (pickup: string, dropoff: string) => ["route", pickup, dropoff] as const,
};
