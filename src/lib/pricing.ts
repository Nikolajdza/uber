import type { FareBreakdown, ProductId } from "@/types/rider";
import { getProduct } from "@/lib/products";

const BASE_FARE = 1.8;
const PER_KM = 0.95;
const PER_MIN = 0.22;
const SERVICE_FEE_RATE = 0.12;
const MIN_FARE = 5.5;

export function estimateFare(
  distanceM: number,
  durationS: number,
  productId: ProductId,
): FareBreakdown {
  const product = getProduct(productId);
  const mult = product?.multiplier ?? 1;
  const km = distanceM / 1000;
  const min = durationS / 60;
  const base = BASE_FARE * mult;
  const distance = km * PER_KM * mult;
  const time = min * PER_MIN * mult;
  const subtotal = base + distance + time;
  const service = Math.max(0.35, subtotal * SERVICE_FEE_RATE);
  const total = Math.max(MIN_FARE, Math.round((subtotal + service) * 100) / 100);
  return {
    base: round2(base),
    distance: round2(distance),
    time: round2(time),
    service: round2(service),
    total,
    currency: "USD",
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

/** Simple surge mock by hour (free, deterministic). */
export function surgeMultiplier(date = new Date()) {
  const h = date.getHours();
  if (h >= 7 && h <= 9) return 1.15;
  if (h >= 17 && h <= 20) return 1.25;
  if (h >= 23 || h <= 2) return 1.1;
  return 1;
}
