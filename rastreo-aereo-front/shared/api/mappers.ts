import type { Point, Scenario, ScenarioConfig } from "@/shared/types/domain";

type KeyMap = readonly (readonly [string, string])[];
type Raw = Record<string, unknown>;

export const DRONE_KEYS: KeyMap = [
  ["name", "name"],
  ["manufacturer", "manufacturer"],
  ["model", "model"],
  ["sizeClass", "size_class"],
  ["massKg", "mass_kg"],
  ["batteryWh", "battery_wh"],
  ["vMin", "v_min"],
  ["vMax", "v_max"],
  ["hMin", "h_min"],
  ["hMax", "h_max"],
  ["vVertical", "v_vertical"],
  ["pBaseW", "p_base_w"],
  ["cDrag", "c_drag"],
  ["cAltitude", "c_altitude_j_m"],
  ["aMaxMs2", "a_max_ms2"],
  ["accelEfficiency", "accel_efficiency"],
  ["datasheetUrl", "datasheet_url"],
  ["active", "active"],
];
const DRONE_READ_ONLY: KeyMap = [
  ["displacementRangeKm", "displacement_range_km"],
  ["bestRangeSpeedMs", "best_range_speed_ms"],
];

export const CAMERA_KEYS: KeyMap = [
  ["name", "name"],
  ["modality", "modality"],
  ["focalLengthMm", "focal_length_mm"],
  ["sensorWidthMm", "sensor_width_mm"],
  ["widthPx", "n_px_width"],
  ["powerW", "power_w"],
  ["batteryWh", "battery_wh"],
  ["maxRangeM", "max_range_m"],
  ["active", "active"],
];
const CAMERA_READ_ONLY: KeyMap = [["fovDeg", "fov_deg"]];

export const PERSON_KEYS: KeyMap = [
  ["name", "name"],
  ["posture", "posture"],
  ["ageGroup", "age_group"],
  ["build", "build"],
  ["heightM", "height_m"],
  ["bodyWidthM", "body_width_m"],
  ["criticalDimM", "critical_dim_m"],
  ["pxMinOptical", "px_min_optical"],
  ["pxMinThermal", "px_min_thermal"],
];

export const CATALOG_MAPS = {
  drones: { keys: DRONE_KEYS, readOnly: DRONE_READ_ONLY },
  camaras: { keys: CAMERA_KEYS, readOnly: CAMERA_READ_ONLY },
  personas: { keys: PERSON_KEYS, readOnly: [] as KeyMap },
};

export function fromApi<T>(raw: Raw, keys: KeyMap, readOnly: KeyMap = []): T {
  const out: Raw = { id: String(raw.id) };
  [...keys, ...readOnly].forEach(([front, api]) => {
    out[front] = raw[api] === null ? undefined : raw[api];
  });
  return out as T;
}

export function toApi(values: Raw, keys: KeyMap): Raw {
  return Object.fromEntries(keys.map(([front, api]) => [api, values[front] === "" ? null : values[front]]));
}

type ApiPoint = { x: number; y: number };

export type ApiScenarioConfig = {
  width_m: number;
  height_m: number;
  cell_size_m: number;
  base: ApiPoint;
  last_seen: ApiPoint | null;
  vegetation_default: ScenarioConfig["vegetationDefault"];
  vegetation_zones: ScenarioConfig["vegetationZones"];
  forbidden_zones: ScenarioConfig["forbiddenZones"];
  hills: { x: number; y: number; height_m: number; sigma_m: number }[];
  paths: ScenarioConfig["paths"];
};

export const configFromApi = (c: ApiScenarioConfig): ScenarioConfig => ({
  widthM: c.width_m,
  heightM: c.height_m,
  cellM: c.cell_size_m,
  base: c.base,
  lastSeen: c.last_seen ?? undefined,
  vegetationDefault: c.vegetation_default,
  vegetationZones: c.vegetation_zones,
  forbiddenZones: c.forbidden_zones,
  hills: c.hills.map((h) => ({ x: h.x, y: h.y, heightM: h.height_m, sigmaM: h.sigma_m })),
  paths: c.paths,
});

export function configToApi(c: ScenarioConfig): ApiScenarioConfig {
  if (!c.base) throw new Error("Falta colocar la base.");
  return {
    width_m: c.widthM,
    height_m: c.heightM,
    cell_size_m: c.cellM,
    base: c.base,
    last_seen: c.lastSeen ?? null,
    vegetation_default: c.vegetationDefault,
    vegetation_zones: c.vegetationZones,
    forbidden_zones: c.forbiddenZones,
    hills: c.hills.map((h) => ({ x: h.x, y: h.y, height_m: h.heightM, sigma_m: h.sigmaM })),
    paths: c.paths,
  };
}

export const minimalConfig = (s: {
  width_m: number;
  height_m: number;
  cell_size_m: number;
  base: Point;
  last_seen: Point | null;
  forbidden_zones: ScenarioConfig["forbiddenZones"];
}): ScenarioConfig => ({
  widthM: s.width_m,
  heightM: s.height_m,
  cellM: s.cell_size_m,
  base: s.base,
  lastSeen: s.last_seen ?? undefined,
  vegetationDefault: "open",
  vegetationZones: [],
  forbiddenZones: s.forbidden_zones,
  hills: [],
  paths: [],
});

export type ApiScenario = { id: number; name: string; config: ApiScenarioConfig };
export type ApiTemplate = { id: number; slug: string; name: string; description: string; config: ApiScenarioConfig };

export const scenarioFromApi = (s: ApiScenario): Scenario => ({
  id: String(s.id),
  name: s.name,
  isTemplate: false,
  config: configFromApi(s.config),
});

export const TEMPLATE_PREFIX = "tpl-";

export const templateFromApi = (t: ApiTemplate): Scenario => ({
  id: `${TEMPLATE_PREFIX}${t.slug}`,
  name: t.name,
  isTemplate: true,
  config: configFromApi(t.config),
});
