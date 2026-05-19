import type { GeoPoint } from "@/types/rider";

export interface PlaceSuggestion {
  id: string;
  title: string;
  subtitle: string;
  point: GeoPoint;
}

const BELGRADE: PlaceSuggestion[] = [
  {
    id: "bg-trg",
    title: "Republic Square",
    subtitle: "City centre",
    point: { lng: 20.46009, lat: 44.8167, label: "Republic Square" },
  },
  {
    id: "bg-airport",
    title: "Belgrade Airport (BEG)",
    subtitle: "Terminal 2",
    point: { lng: 20.2091, lat: 44.8184, label: "Belgrade Airport" },
  },
  {
    id: "bg-usce",
    title: "Usce Shopping Center",
    subtitle: "New Belgrade",
    point: { lng: 20.4372, lat: 44.8169, label: "Usce Shopping Center" },
  },
  {
    id: "bg-ada",
    title: "Ada Ciganlija",
    subtitle: "Lake & park",
    point: { lng: 20.3912, lat: 44.7869, label: "Ada Ciganlija" },
  },
  {
    id: "bg-sava",
    title: "Sava Centar",
    subtitle: "Congress hall",
    point: { lng: 20.4225, lat: 44.8142, label: "Sava Centar" },
  },
];

const DEMO_US: PlaceSuggestion[] = [
  {
    id: "airport",
    title: "City Airport",
    subtitle: "Terminal loop",
    point: { lng: -122.4075, lat: 37.6213, label: "City Airport" },
  },
  {
    id: "downtown",
    title: "Downtown Station",
    subtitle: "Transit hub",
    point: { lng: -122.4014, lat: 37.7899, label: "Downtown Station" },
  },
  {
    id: "park",
    title: "Riverside Park",
    subtitle: "East entrance",
    point: { lng: -122.4194, lat: 37.7699, label: "Riverside Park" },
  },
  {
    id: "stadium",
    title: "Bay Arena",
    subtitle: "Gate A",
    point: { lng: -122.3875, lat: 37.7782, label: "Bay Arena" },
  },
  {
    id: "hospital",
    title: "General Hospital",
    subtitle: "Emergency",
    point: { lng: -122.443, lat: 37.7465, label: "General Hospital" },
  },
  {
    id: "university",
    title: "State University",
    subtitle: "Main quad",
    point: { lng: -122.3035, lat: 37.8726, label: "State University" },
  },
];

/** Curated suggestions — Belgrade first, then demo US points. */
export const MOCK_PLACES: PlaceSuggestion[] = [...BELGRADE, ...DEMO_US];

export function searchMockPlaces(query: string): PlaceSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return MOCK_PLACES.slice(0, 6);
  return MOCK_PLACES.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.subtitle.toLowerCase().includes(q) ||
      p.point.label?.toLowerCase().includes(q),
  ).slice(0, 10);
}
