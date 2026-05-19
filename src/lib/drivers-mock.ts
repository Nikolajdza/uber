import type { DriverProfile } from "@/types/rider";

export const MOCK_DRIVERS: DriverProfile[] = [
  {
    id: "d1",
    name: "Alex M.",
    rating: 4.95,
    trips: 4820,
    vehicle: "Toyota Prius",
    plate: "UBR 204",
    avatarUrl: "",
  },
  {
    id: "d2",
    name: "Jordan K.",
    rating: 4.88,
    trips: 1204,
    vehicle: "Hyundai Ioniq",
    plate: "UBR 918",
    avatarUrl: "",
  },
  {
    id: "d3",
    name: "Sam R.",
    rating: 4.92,
    trips: 3310,
    vehicle: "Tesla Model 3",
    plate: "UBR 442",
    avatarUrl: "",
  },
];

export function pickDriver(seed: string) {
  const idx =
    Math.abs(seed.split("").reduce((a, c) => a + c.charCodeAt(0), 0)) %
    MOCK_DRIVERS.length;
  return MOCK_DRIVERS[idx];
}
