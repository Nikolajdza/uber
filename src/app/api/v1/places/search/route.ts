import { NextResponse } from "next/server";
import { searchMockPlaces, type PlaceSuggestion } from "@/lib/places-mock";

type NominatimResult = {
  place_id: number;
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    road?: string;
    house_number?: string;
    suburb?: string;
    neighbourhood?: string;
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    country?: string;
  };
  type?: string;
  class?: string;
};

function buildTitle(r: NominatimResult): string {
  const a = r.address ?? {};
  const road = a.road ? `${a.road}${a.house_number ? ` ${a.house_number}` : ""}` : "";
  if (road) return road;
  return r.display_name.split(",")[0]?.trim() || r.display_name;
}

function buildSubtitle(r: NominatimResult): string {
  const a = r.address ?? {};
  const city = a.city || a.town || a.village || a.suburb || a.state || "";
  const country = a.country || "";
  return [city, country].filter(Boolean).join(", ") || r.display_name.split(",").slice(1, 3).join(",").trim();
}

async function fetchNominatim(
  q: string,
  bias?: { lat: number; lng: number },
): Promise<PlaceSuggestion[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "8");
  url.searchParams.set("accept-language", "sr,en");
  if (bias && Number.isFinite(bias.lat) && Number.isFinite(bias.lng)) {
    const dLat = 0.6;
    const dLng = 0.9;
    url.searchParams.set(
      "viewbox",
      `${bias.lng - dLng},${bias.lat + dLat},${bias.lng + dLng},${bias.lat - dLat}`,
    );
    url.searchParams.set("bounded", "0");
  }
  const res = await fetch(url.toString(), {
    headers: { "User-Agent": "uber-clone-demo/1.0 (educational)" },
    next: { revalidate: 0 },
  });
  if (!res.ok) throw new Error(`nominatim ${res.status}`);
  const data = (await res.json()) as NominatimResult[];
  return data.map((r) => {
    const title = buildTitle(r);
    return {
      id: `osm-${r.place_id}`,
      title,
      subtitle: buildSubtitle(r),
      point: {
        lng: parseFloat(r.lon),
        lat: parseFloat(r.lat),
        label: title,
      },
    } as PlaceSuggestion;
  });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();
  const lat = parseFloat(searchParams.get("lat") ?? "");
  const lng = parseFloat(searchParams.get("lng") ?? "");
  const bias = Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : undefined;

  const mock = searchMockPlaces(q);

  // Short queries → only curated mock list (also avoids spamming Nominatim).
  if (q.length < 3) {
    return NextResponse.json({ results: mock });
  }

  try {
    const geocoded = await fetchNominatim(q, bias);
    const seen = new Set(mock.map((m) => m.title.toLowerCase()));
    const merged: PlaceSuggestion[] = [...mock];
    for (const g of geocoded) {
      const key = g.title.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(g);
      }
    }
    return NextResponse.json({ results: merged.slice(0, 14) });
  } catch {
    return NextResponse.json({ results: mock });
  }
}
