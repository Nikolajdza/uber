import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    id: "user_mock",
    name: "Rider",
    phone: "+1 *** *** **90",
    rating: 5.0,
    uberOne: false,
  });
}
