export type Fleet = Record<string, number>;

type Item = { id: string };

export type FleetSelection = { total: number; droneIds: string[]; cameraIds: string[] };

export const DEFAULT_FLEET_SIZE = 3;

export const fleetKey = (droneId: string, cameraId: string) => `${droneId}:${cameraId}`;

export function defaultFleet(drones: Item[], cameras: Item[]): Fleet {
  const fleet: Fleet = {};
  if (!cameras.length) return fleet;
  for (let i = 0; i < DEFAULT_FLEET_SIZE && drones.length; i++) {
    const key = fleetKey(drones[i % drones.length].id, cameras[0].id);
    fleet[key] = (fleet[key] ?? 0) + 1;
  }
  return fleet;
}

export function fleetSelection(fleet: Fleet, drones: Item[], cameras: Item[]): FleetSelection {
  const usedCameras = new Set<string>();
  const droneIds: string[] = [];
  let total = 0;
  for (const drone of drones) {
    let subtotal = 0;
    for (const camera of cameras) {
      const count = fleet[fleetKey(drone.id, camera.id)] ?? 0;
      if (count > 0) usedCameras.add(camera.id);
      subtotal += count;
    }
    if (subtotal > 0) droneIds.push(drone.id);
    total += subtotal;
  }
  return { total, droneIds, cameraIds: cameras.filter((camera) => usedCameras.has(camera.id)).map((camera) => camera.id) };
}
