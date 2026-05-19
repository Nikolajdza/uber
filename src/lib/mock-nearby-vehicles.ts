/** Small lng/lat offsets around a point — demo “drivers nearby” on maps. */
const OFFSETS: [number, number][] = [
  [0.0042, 0.0018],
  [-0.0036, 0.0024],
  [0.0021, -0.0035],
  [-0.0044, -0.0011],
  [0.0015, 0.004],
  [-0.0022, -0.0038],
  [0.0051, -0.0006],
];

export function mockNearbyVehiclePositions(center: [number, number]): [number, number][] {
  const [lng, lat] = center;
  return OFFSETS.map(([dl, dlat]) => [lng + dl, lat + dlat] as [number, number]);
}
