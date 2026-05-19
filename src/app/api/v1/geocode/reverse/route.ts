import { NextResponse } from "next/server";

/**
 * Reverse geocode via OSM Nominatim (free). Called from the browser through our API to satisfy CORS + User-Agent policy.
 * https://operations.osmfoundation.org/policies/nominatim/
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");
  const lang = searchParams.get("lang") ?? "sr";

  const latN = lat ? Number(lat) : NaN;
  const lngN = lng ? Number(lng) : NaN;
  if (!Number.isFinite(latN) || !Number.isFinite(lngN)) {
    return NextResponse.json({ error: "lat and lng required" }, { status: 400 });
  }

  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("lat", String(latN));
  url.searchParams.set("lon", String(lngN));
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", lang);

  const res = await fetch(url.toString(), {
    headers: {
      "User-Agent": "UberClonePortfolio/1.0 (https://github.com/example; dev-local)",
    },
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    return NextResponse.json({ error: "Geocoder failed" }, { status: 502 });
  }

  const data = (await res.json()) as {
    display_name?: string;
    address?: Record<string, string>;
  };

  const a = data.address ?? {};
  const city =
    a.city ||
    a.town ||
    a.village ||
    a.municipality ||
    a.state_district ||
    a.county ||
    "";
  const country = a.country || "";
  const shortLabel = [city, country].filter(Boolean).join(", ") || data.display_name || "Unknown";

  return NextResponse.json({
    shortLabel,
    displayName: data.display_name,
    city,
    country,
  });
}
