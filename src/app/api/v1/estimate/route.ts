import { NextResponse } from "next/server";
import { z } from "zod";
import { estimateFare } from "@/lib/pricing";
import type { ProductId } from "@/types/rider";

const bodySchema = z.object({
  distanceM: z.number().nonnegative(),
  durationS: z.number().nonnegative(),
  productId: z.enum(["uberx", "comfort", "green", "xl"]),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { distanceM, durationS, productId } = parsed.data;
  const fare = estimateFare(distanceM, durationS, productId as ProductId);
  return NextResponse.json({ fare });
}
