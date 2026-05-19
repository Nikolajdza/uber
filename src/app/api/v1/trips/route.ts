import { NextResponse } from "next/server";
import { z } from "zod";
import { createTripId } from "@/lib/trip-id";

const bodySchema = z.object({
  pickup: z.object({ lng: z.number(), lat: z.number(), label: z.string().optional() }),
  dropoff: z.object({ lng: z.number(), lat: z.number(), label: z.string().optional() }),
  productId: z.enum(["uberx", "comfort", "green", "xl"]),
  distanceM: z.number(),
  durationS: z.number(),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const id = createTripId();
  return NextResponse.json({
    id,
    status: "requested",
    message: "Stub: replace with real dispatch service.",
  });
}
