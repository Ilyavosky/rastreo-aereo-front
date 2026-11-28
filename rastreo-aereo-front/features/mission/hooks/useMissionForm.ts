"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createRun } from "@/features/runs/services/run.service";
import { ensureScenarioId, selectScenario } from "@/features/scenarios/services/scenario.service";
import { validateWithYup, type FieldErrors } from "@/shared/lib/validation";
import { missionSchema } from "../schemas/mission.schema";
import { DEFAULT_CAMERA_TYPES, DEFAULT_DRONE_TYPES, DEFAULT_PARAMS, type ParamKey } from "../services/mission.rules";
import type { MissionData } from "./useMission";

const firstIds = (items: { id: string }[], count: number) => items.slice(0, count).map((item) => item.id);
const toggled = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);

export function useMissionForm(data: MissionData) {
  const router = useRouter();
  const [source, setSource] = useState(data);
  const [scenarioId, setScenarioId] = useState(data.selected.id);
  const [personId, setPersonId] = useState(data.persons[0]?.id ?? "");
  const [droneIds, setDroneIds] = useState(() => firstIds(data.drones, DEFAULT_DRONE_TYPES));
  const [cameraIds, setCameraIds] = useState(() => firstIds(data.cameras, DEFAULT_CAMERA_TYPES));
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

  const clear = (key: string) => {
    setErrors((e) => ({ ...e, [key]: "" }));
    setFailure("");
  };

  const start = async () => {
    const result = await validateWithYup(missionSchema, {
      personId,
      droneTypes: droneIds.length,
      cameraTypes: cameraIds.length,
      ...params,
    });
    if (!result.ok) return setErrors(result.errors);
    setStarting(true);
    setFailure("");
    const v = result.values;
    try {
      const id = await createRun({
        scenarioId: await ensureScenarioId(scenario),
        personId: Number(v.personId),
        droneIds: droneIds.map(Number),
        cameraIds: cameraIds.map(Number),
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
    droneIds,
    cameraIds,
    toggleDrone: (id: string) => (setDroneIds((ids) => toggled(ids, id)), clear("droneTypes")),
    toggleCamera: (id: string) => (setCameraIds((ids) => toggled(ids, id)), clear("cameraTypes")),
    total: Number(params.drones) > 0 ? Math.floor(Number(params.drones)) : 0,
    params,
    setParam: (key: ParamKey, value: string) => (setParams((p) => ({ ...p, [key]: value })), clear(key)),
    errors,
    failure,
    start,
    isStarting,
  };
}

export type MissionForm = ReturnType<typeof useMissionForm>;
