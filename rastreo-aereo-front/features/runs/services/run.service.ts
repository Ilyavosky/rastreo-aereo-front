import { api, apiUrl } from "@/shared/api/client";
import { scenarioFromApi, type ApiScenario } from "@/shared/api/mappers";
import { pickNumber } from "@/shared/lib/numbers";
import type { Scenario } from "@/shared/types/domain";
import type { Generation, Run, RunStatus } from "./run.types";

type ApiGeneration = {
  gen: number;
  n_feasible: number;
  best_r_de: number | null;
  best_t_mission_min: number | null;
  best_e_total_wh: number | null;
  hypervolume: number | null;
  evaluations: number | null;
  elapsed_s: number | null;
  n_front: number | null;
};

type ApiRun = {
  id: number;
  scenario_id: number | null;
  status: RunStatus;
  progress: number;
  error: string | null;
  created_at: string;
};

type ApiRunDetail = ApiRun & { params: Record<string, unknown>; latest_generation: ApiGeneration | null };

export const mapGeneration = (g: ApiGeneration): Generation => ({
  gen: g.gen,
  nFeasible: g.n_feasible,
  bestRde: g.best_r_de,
  bestTime: g.best_t_mission_min,
  bestEnergy: g.best_e_total_wh,
  hypervolume: g.hypervolume,
  evaluations: g.evaluations,
  elapsedS: g.elapsed_s,
  nFront: g.n_front,
});

function toRun(detail: ApiRunDetail, scenario?: Scenario): Run {
  const { params } = detail;
  return {
    id: String(detail.id),
    scenarioId: detail.scenario_id === null ? undefined : String(detail.scenario_id),
    scenarioName: scenario?.name ?? (detail.scenario_id === null ? "Escenario eliminado" : `Escenario ${detail.scenario_id}`),
    scenario: scenario?.config,
    status: detail.status,
    progress: detail.progress,
    error: detail.error ?? undefined,
    drones: pickNumber(params.n_drones),
    points: pickNumber(params.n_points),
    population: pickNumber(params.population_size),
    generations: pickNumber(params.generations),
    seed: pickNumber(params.seed),
    compact: params.compact === true,
    generation: detail.latest_generation?.gen ?? 0,
    createdAt: detail.created_at,
  };
}

async function scenarioOf(id: number | null) {
  if (id === null) return undefined;
  try {
    return scenarioFromApi(await api<ApiScenario>(`/scenarios/${id}`));
  } catch {
    return undefined;
  }
}

export async function listRuns() {
  const [summaries, scenarios] = await Promise.all([api<ApiRun[]>("/runs"), api<ApiScenario[]>("/scenarios")]);
  const byId = new Map(scenarios.map((item) => [item.id, scenarioFromApi(item)]));
  const details = await Promise.all(summaries.map((run) => api<ApiRunDetail>(`/runs/${run.id}`)));
  return details.map((detail) => toRun(detail, detail.scenario_id === null ? undefined : byId.get(detail.scenario_id)));
}

export async function getRun(id: string) {
  const detail = await api<ApiRunDetail>(`/runs/${id}`);
  return toRun(detail, await scenarioOf(detail.scenario_id));
}

export async function listGenerations(id: string) {
  return (await api<ApiGeneration[]>(`/runs/${id}/generations`)).map(mapGeneration);
}

export type CreateRunInput = {
  scenarioId: number;
  personId: number;
  droneIds: number[];
  cameraIds: number[];
  drones: number;
  points: number;
  population: number;
  generations: number;
  crossover: number;
  eta: number;
  sigma: number;
  reservePct: number;
  separation: number;
  seed: number;
  randomFactor: number;
  compact?: boolean;
};

export async function createRun(input: CreateRunInput) {
  const created = await api<ApiRun>("/runs", {
    method: "POST",
    body: {
      scenario_id: input.scenarioId,
      person_id: input.personId,
      drone_ids: input.droneIds,
      camera_ids: input.cameraIds,
      n_drones: input.drones,
      n_points: input.points,
      population_size: input.population,
      generations: input.generations,
      crossover_prob: input.crossover,
      crossover_eta: input.eta,
      mutation_sigma: input.sigma,
      battery_reserve: input.reservePct / 100,
      min_separation_m: input.separation,
      seed: input.seed,
      random_baseline_factor: input.randomFactor,
      compact: input.compact,
    },
  });
  return String(created.id);
}

export async function cancelRun(id: string) {
  await api(`/runs/${id}/cancel`, { method: "POST" });
}

export async function deleteRun(id: string) {
  await api(`/runs/${id}`, { method: "DELETE" });
}

type StreamHandlers = {
  onGeneration: (generation: Generation) => void;
  onStatus: (status: RunStatus, progress: number) => void;
  onDone: (status: RunStatus, error?: string) => void;
  onFailure: (message: string) => void;
};

export function openRunStream(id: string, handlers: StreamHandlers) {
  const source = new EventSource(apiUrl(`/runs/${id}/stream`));
  const read = (event: Event) => JSON.parse((event as MessageEvent<string>).data);

  source.addEventListener("generation", (event) => handlers.onGeneration(mapGeneration(read(event))));
  source.addEventListener("status", (event) => {
    const { status, progress } = read(event);
    handlers.onStatus(status, progress);
  });
  source.addEventListener("done", (event) => {
    source.close();
    const { status, error } = read(event);
    handlers.onDone(status, error ?? undefined);
  });
  source.addEventListener("error", (event) => {
    if (!(event instanceof MessageEvent)) return;
    source.close();
    handlers.onFailure(read(event).detail ?? "Se interrumpió el seguimiento de la corrida");
  });

  return () => source.close();
}
