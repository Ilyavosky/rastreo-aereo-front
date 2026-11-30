import { api } from "@/shared/api/client";
import { minimalConfig } from "@/shared/api/mappers";
import type { Point, ScenarioConfig } from "@/shared/types/domain";

export type Metrics = { rde: number; time: number; energy: number };
export type ProfileId = "best_detection" | "balanced" | "lowest_consumption";
export type Summary = Metrics & { id: number; feasible: boolean; explored: number; detected: number; detectionOverExplored: number };
export type Adjustment = { key: string; label: string; unit: string; requested: number; applied: number };
export type RowKind = "ga" | "grid" | "random";
export type Row = Metrics & { id: string; label: string; short: string; kind: RowKind; profile?: ProfileId; feasible: boolean };

export type Results = {
  profiles: Partial<Record<ProfileId, Summary>>;
  baselines: Record<string, Summary>;
  pareto: Summary[];
  rows: Row[];
  feasible: boolean;
  adjustments: Adjustment[];
};

export type FlightDrone = {
  droneName: string;
  cameraName: string;
  route: Point[];
  timeS: number;
  energyWh: number;
  avgSpeedMs: number;
  meanHeightM: number;
  batteryRemainingPct: number;
};

export type Trajectory = { config: ScenarioConfig; drones: FlightDrone[] };

export const PROFILE_IDS: ProfileId[] = ["best_detection", "balanced", "lowest_consumption"];

export const PROFILE_LABEL: Record<ProfileId, string> = {
  best_detection: "Mayor detección",
  balanced: "Equilibrada",
  lowest_consumption: "Menor consumo",
};

const PROFILE_SHORT: Record<ProfileId, string> = {
  best_detection: "detección",
  balanced: "equilibrada",
  lowest_consumption: "consumo",
};

type ApiSummary = {
  id: number;
  feasible: boolean;
  r_de: number;
  t_mission_min: number;
  e_total_wh: number;
  area_explored_pct: number;
  area_detected_pct: number;
  detection_over_explored_pct: number;
};

type ApiComparison = { method: string; feasible: boolean; r_de: number; t_mission_min: number; e_total_wh: number };

type ApiResults = {
  feasible: boolean;
  adjustments: Record<string, { requested: number; applied: number }>;
  profiles: Record<string, ApiSummary>;
  baselines: Record<string, ApiSummary>;
  pareto: ApiSummary[];
  comparison: ApiComparison[];
};

const summary = (s: ApiSummary): Summary => ({
  id: s.id,
  feasible: s.feasible,
  rde: s.r_de,
  time: s.t_mission_min,
  energy: s.e_total_wh,
  explored: s.area_explored_pct,
  detected: s.area_detected_pct,
  detectionOverExplored: s.detection_over_explored_pct,
});

const ADJUSTABLE: Record<string, { label: string; unit: string; scale: number }> = {
  min_separation_m: { label: "Separación mínima", unit: "m", scale: 1 },
  battery_reserve: { label: "Reserva de batería", unit: "%", scale: 100 },
};

function rowOf(item: ApiComparison): Row {
  const metrics = { rde: item.r_de, time: item.t_mission_min, energy: item.e_total_wh, feasible: item.feasible };
  if (item.method === "grid") return { ...metrics, id: "grid", label: "Cuadrícula", short: "Cuadrícula", kind: "grid" };
  const random = item.method.startsWith("random_");
  const profile = item.method.replace(/^(ga_|random_)/, "") as ProfileId;
  const label = PROFILE_LABEL[profile].toLowerCase();
  return {
    ...metrics,
    id: item.method,
    label: `${random ? "Azar" : "AG"} · ${label}`,
    short: `${random ? "Azar" : "AG"} ${PROFILE_SHORT[profile]}`,
    kind: random ? "random" : "ga",
    profile,
  };
}

export async function getResults(runId: string): Promise<Results> {
  const raw = await api<ApiResults>(`/runs/${runId}/results`);
  const rows = raw.comparison.map(rowOf);
  const order = (row: Row) => (row.kind === "ga" ? 0 : row.kind === "grid" ? 1 : 2);
  return {
    profiles: Object.fromEntries(Object.entries(raw.profiles).map(([key, value]) => [key, summary(value)])),
    baselines: Object.fromEntries(Object.entries(raw.baselines).map(([key, value]) => [key, summary(value)])),
    pareto: raw.pareto.map(summary),
    rows: rows.sort((a, b) => order(a) - order(b)),
    feasible: raw.feasible,
    adjustments: Object.entries(raw.adjustments ?? {}).flatMap(([key, value]) => {
      const meta = ADJUSTABLE[key];
      return meta ? [{ key, label: meta.label, unit: meta.unit, requested: value.requested * meta.scale, applied: value.applied * meta.scale }] : [];
    }),
  };
}

type ApiTrajectories = {
  scenario: Parameters<typeof minimalConfig>[0];
  solution: {
    route: {
      drones: {
        drone_name: string;
        camera_name: string;
        waypoints: { x: number; y: number; h: number }[];
        time_s: number;
        energy_wh: number;
        avg_speed_ms: number;
        battery_remaining_pct: number;
      }[];
    };
  };
};

export async function getTrajectory(runId: string, profile: string, fallback?: ScenarioConfig): Promise<Trajectory> {
  const raw = await api<ApiTrajectories>(`/runs/${runId}/trajectories`, { query: { profile } });
  return {
    config: fallback ?? minimalConfig(raw.scenario),
    drones: raw.solution.route.drones.map((drone) => ({
      droneName: drone.drone_name,
      cameraName: drone.camera_name,
      route: drone.waypoints.map(({ x, y }) => ({ x, y })),
      timeS: drone.time_s,
      energyWh: drone.energy_wh,
      avgSpeedMs: drone.avg_speed_ms,
      meanHeightM: drone.waypoints.reduce((sum, w) => sum + w.h, 0) / Math.max(1, drone.waypoints.length),
      batteryRemainingPct: drone.battery_remaining_pct,
    })),
  };
}

export function comparisonNote(ga: Metrics, grid?: Metrics) {
  if (!grid) return "";
  const detection = ga.rde >= grid.rde ? `El AG detecta más (${ga.rde.toFixed(1)} %).` : `La cuadrícula detecta más (${grid.rde.toFixed(1)} %).`;
  const time = ga.time <= grid.time ? "menos" : "más";
  const energy = ga.energy <= grid.energy ? "menos" : "más";
  return `${detection} El AG usa ${time} tiempo y ${energy} energía.`;
}

export type ApiManeuver = {
  drone_index: number;
  seq: number;
  kind: "outbound" | "search" | "return";
  x0: number;
  y0: number;
  h0: number;
  x1: number;
  y1: number;
  h1: number;
  z0: number | null;
  z1: number | null;
  distance_m: number;
  speed_cruise_ms: number;
  accel_ms2: number;
  t_start_s: number;
  t_end_s: number;
  energy_base_wh: number;
  energy_drag_wh: number;
  energy_climb_wh: number;
  energy_accel_wh: number;
  battery_remaining_pct: number;
};

export const getManeuvers = (runId: string, solutionId: number, droneIndex: number) =>
  api<ApiManeuver[]>(`/runs/${runId}/solutions/${solutionId}/maneuvers`, { query: { drone_index: droneIndex } });

export type Constraint = { value: number; satisfied: boolean; formula: string };

export type Calculation = {
  formulas: Record<string, string>;
  drones: {
    drone: { name: string };
    camera: { name: string; modality: string };
    optics: Record<string, number | boolean>;
    flight: Record<string, number>;
    energy: Record<string, number>;
    constraints: Record<string, Constraint>;
  }[];
  separation: Constraint;
  objectives: Record<string, number>;
  feasible: boolean;
  constraint_violation: number;
};

export const getCalculation = (runId: string, solutionId: number) =>
  api<Calculation>(`/runs/${runId}/solutions/${solutionId}/calculation`);
