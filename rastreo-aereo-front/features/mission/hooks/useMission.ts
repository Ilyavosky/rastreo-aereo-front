"use client";

import { listEquipment } from "@/features/catalogs";
import { listScenarios, pickSelected } from "@/features/scenarios/services/scenario.service";
import { useResource } from "@/shared/lib/useResource";

async function loadMission() {
  const [scenarios, equipment] = await Promise.all([listScenarios(), listEquipment()]);
  return { scenarios, selected: pickSelected(scenarios), ...equipment };
}

export type MissionData = Awaited<ReturnType<typeof loadMission>>;

export const useMission = () => useResource(loadMission);
