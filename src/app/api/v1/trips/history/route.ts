import { NextResponse } from "next/server";
import type { TripListItem } from "@/types/rider";

const MOCK_HISTORY: TripListItem[] = [
  {
    id: "h1",
    when: "Yesterday · 6:12 PM",
    title: "Downtown Station",
    subtitle: "UberX · 12 min trip",
    price: "$18.40",
    status: "completed",
  },
  {
    id: "h2",
    when: "Mon · 8:03 AM",
    title: "City Airport",
    subtitle: "Comfort · 28 min trip",
    price: "$64.10",
    status: "completed",
  },
  {
    id: "h3",
    when: "Sun · 11:41 PM",
    title: "Riverside Park",
    subtitle: "UberX · 7 min trip",
    price: "$0.00",
    status: "canceled",
  },
];

export async function GET() {
  return NextResponse.json({ trips: MOCK_HISTORY });
}
