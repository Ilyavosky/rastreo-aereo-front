import { api } from "@/shared/api/client";
import { CATALOG_MAPS, fromApi, toApi } from "@/shared/api/mappers";
import type { Camera, Drone, Person } from "@/shared/types/domain";
import type { CatalogItem, CatalogKind } from "../config/catalogs";

const PATHS: Record<CatalogKind, string> = { drones: "/drones", camaras: "/cameras", personas: "/persons" };

async function fetchAll<T>(kind: CatalogKind) {
  const { keys, readOnly } = CATALOG_MAPS[kind];
  const rows = await api<Record<string, unknown>[]>(PATHS[kind]);
  return rows.map((row) => fromApi<T>(row, keys, readOnly));
}

export async function listCatalog(kind: CatalogKind) {
  return fetchAll<CatalogItem>(kind);
}

export async function saveCatalogItem(kind: CatalogKind, values: Record<string, unknown>, previous?: CatalogItem) {
  const { keys } = CATALOG_MAPS[kind];
  const body = toApi({ active: true, ...previous, ...values }, keys);
  if (previous) await api(`${PATHS[kind]}/${previous.id}`, { method: "PUT", body });
  else await api(PATHS[kind], { method: "POST", body });
}

export async function deleteCatalogItem(kind: CatalogKind, id: string) {
  await api(`${PATHS[kind]}/${id}`, { method: "DELETE" });
}

export async function listEquipment() {
  const [drones, cameras, persons] = await Promise.all([
    fetchAll<Drone>("drones"),
    fetchAll<Camera>("camaras"),
    fetchAll<Person>("personas"),
  ]);
  return { drones: drones.filter((item) => item.active), cameras: cameras.filter((item) => item.active), persons };
}
