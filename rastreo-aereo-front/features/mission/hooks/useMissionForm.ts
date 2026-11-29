"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createRun } from "@/features/runs/services/run.service";
import { ensureScenarioId, selectScenario } from "@/features/scenarios/services/scenario.service";
import { validateWithYup, type FieldErrors } from "@/shared/lib/validation";
import { missionSchema } from "../schemas/mission.schema";
import { defaultFleet, fleetKey, fleetSelection } from "../services/fleet";
import { DEFAULT_PARAMS, isLargeRun, type ParamKey } from "../services/mission.rules";
import type { MissionData } from "./useMission";

export function useMissionForm(data: MissionData) {
  const router = useRouter();
  const [source, setSource] = useState(data);
  const [scenarioId, setScenarioId] = useState(data.selected.id);
  const [personId, setPersonId] = useState(data.persons[0]?.id ?? "");
  const [fleet, setFleet] = useState(() => defaultFleet(data.drones, data.cameras));
  const [params, setParams] = useState(DEFAULT_PARAMS);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState("");
  const [isStarting, setStarting] = useState(false);

  if (source !== data) {
    setSource(data);
    setScenarioId(data.selected.id);
    setStarting(false);
  }

  const scenario = data.scenarios.find((s) => s.id === scenarioId) ?? data.selected;
  const selection = fleetSelection(fleet, data.drones, data.cameras);
  const large = isLargeRun(selection.total, Number(params.points) || 0, Number(params.population) || 0);

  const clear = (key: string) => {
    setErrors((e) => ({ ...e, [key]: "" }));
    setFailure("");
  };

  const start = async () => {
    const result = await validateWithYup(missionSchema, { personId, drones: selection.total, ...params });
    if (!result.ok) return setErrors(result.errors);
    setStarting(true);
    setFailure("");
    const v = result.values;
    try {
      const id = await createRun({
        scenarioId: await ensureScenarioId(scenario),
        personId: Number(v.personId),
        droneIds: selection.droneIds.map(Number),
        cameraIds: selection.cameraIds.map(Number),
        drones: v.drones,
        points: v.points,
        population: v.population,
        generations: v.generations,
        crossover: v.crossover,
        eta: v.eta,
        sigma: v.sigma,
        reservePct: v.reserve,
        separation: v.separation,
        seed: v.seed,
        randomFactor: v.randomFactor,
        compact: large,
      });
      router.push(`/corridas/${id}`);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "No se pudo iniciar la corrida");
      setStarting(false);
    }
  };

  return {
    scenario,
    setScenario: (id: string) => (setScenarioId(id), selectScenario(id)),
    personId,
    setPersonId: (id: string) => (setPersonId(id), clear("personId")),
    fleet,
    total: selection.total,
    large,
    setCount: (droneId: string, cameraId: string, count: number) => (setFleet((f) => ({ ...f, [fleetKey(droneId, cameraId)]: count })), clear("drones")),
    params,
    setParam: (key: ParamKey, value: string) => (setParams((p) => ({ ...p, [key]: value })), clear(key)),
    errors,
    failure,
    start,
    isStarting,
  };
}

export type MissionForm = ReturnType<typeof useMissionForm>;
