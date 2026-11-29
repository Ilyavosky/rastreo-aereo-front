import type { ScenarioConfig } from "@/shared/types/domain";

export type RunStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

export type Generation = {
  gen: number;
  nFeasible: number;
  bestRde: number | null;
  bestTime: number | null;
  bestEnergy: number | null;
  hypervolume: number | null;
  evaluations: number | null;
  elapsedS: number | null;
  nFront: number | null;
};

export type Run = {
  id: string;
  scenarioId?: string;
  scenarioName: string;
  scenario?: ScenarioConfig;
  status: RunStatus;
  progress: number;
  error?: string;
  drones: number;
  points: number;
  population: number;
  generations: number;
  seed: number;
  compact: boolean;
  generation: number;
  createdAt: string;
};
