"use client";

import { useCallback, useState } from "react";
import { getRun } from "@/features/runs/services/run.service";
import { useResource } from "@/shared/lib/useResource";
import { getResults, getTrajectory, type ProfileId } from "../services/results.service";

export function useResults(id: string) {
  const [profileId, setProfileId] = useState<ProfileId>("balanced");

  const loadBase = useCallback(async () => {
    const run = await getRun(id);
    return { run, results: run.status === "completed" ? await getResults(id) : null };
  }, [id]);
  const base = useResource(loadBase);
  const run = base.data?.run;
  const completed = run?.status === "completed";

  const loadFlights = useCallback(async () => {
    if (!completed || run?.compact) return null;
    const optional = (profile: string) => getTrajectory(id, profile, run?.scenario).catch(() => undefined);
    const [ga, grid, random] = await Promise.all([
      getTrajectory(id, profileId, run?.scenario),
      optional("grid"),
      optional(`random_${profileId}`),
    ]);
    return { ga, grid, random };
  }, [id, profileId, completed, run?.compact, run?.scenario]);
  const flights = useResource(loadFlights);

  return {
    run,
    results: base.data?.results ?? undefined,
    flights: flights.data ?? undefined,
    error: base.error ?? flights.error,
    isLoading: base.isLoading || (completed === true && flights.isLoading),
    reload: () => (base.reload(), flights.reload()),
    profileId,
    setProfileId,
  };
}
