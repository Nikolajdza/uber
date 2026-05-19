import type { Product } from "@/types/rider";

export const PRODUCTS: Product[] = [
  {
    id: "uberx",
    name: "UberX",
    description: "Affordable everyday rides",
    seats: 4,
    etaMinutes: 3,
    multiplier: 1,
  },
  {
    id: "comfort",
    name: "Comfort",
    description: "Newer cars with extra legroom",
    seats: 4,
    etaMinutes: 5,
    multiplier: 1.25,
  },
  {
    id: "green",
    name: "Uber Green",
    description: "Low-emission vehicles",
    seats: 4,
    etaMinutes: 6,
    multiplier: 1.08,
  },
  {
    id: "xl",
    name: "UberXL",
    description: "Affordable rides for groups up to 6",
    seats: 6,
    etaMinutes: 7,
    multiplier: 1.45,
  },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
