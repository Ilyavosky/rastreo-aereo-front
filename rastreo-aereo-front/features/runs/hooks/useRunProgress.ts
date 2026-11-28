"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useResource } from "@/shared/lib/useResource";
import { cancelRun, getRun, listGenerations, openRunStream } from "../services/run.service";
import { isActive } from "../services/run.rules";
import type { Generation, Run, RunStatus } from "../services/run.types";

type Live = { id: string; status?: RunStatus; progress?: number; error?: string; generations: Generation[] };

const merge = (base: Generation[], extra: Generation[]) => {
  const byGen = new Map([...base, ...extra].map((item) => [item.gen, item]));
  return [...byGen.values()].sort((a, b) => a.gen - b.gen);
};

export function useRunProgress(id: string) {
  const router = useRouter();
  const load = useCallback(async () => {
    const [run, generations] = await Promise.all([getRun(id), listGenerations(id)]);
    return { run, generations };
  }, [id]);
  const { data, error, isLoading, reload } = useResource(load);
  const [live, setLive] = useState<Live>();
  const [isCancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const streaming = Boolean(data && isActive(data.run));

  useEffect(() => {
    if (!streaming || isCancelling) return;
    const update = (change: (current: Live) => Partial<Live>) =>
      setLive((current) => {
        const base = current?.id === id ? current : { id, generations: [] };
        return { ...base, ...change(base) };
      });

    return openRunStream(id, {
      onGeneration: (generation) => update((c) => ({ generations: merge(c.generations, [generation]) })),
      onStatus: (status, progress) => update(() => ({ status, progress })),
      onDone: (status, failure) => {
        update(() => ({ status, error: failure, progress: status === "completed" ? 1 : undefined }));
        if (status === "completed") router.push(`/corridas/${id}/resultados`);
        else reload();
      },
      onFailure: (message) => update(() => ({ status: "failed", error: message })),
    });
  }, [streaming, isCancelling, id, router, reload]);

  const current = live?.id === id ? live : undefined;
  const generations = useMemo(() => merge(data?.generations ?? [], current?.generations ?? []), [data, current]);
  const run: Run | undefined = data && {
    ...data.run,
    status: current?.status ?? data.run.status,
    progress: current?.progress ?? data.run.progress,
    error: current?.error ?? data.run.error,
    generation: generations.at(-1)?.gen ?? data.run.generation,
  };

  const cancel = async () => {
    setCancelling(true);
    setCancelError("");
    try {
      await cancelRun(id);
      router.push("/corridas");
    } catch (failure) {
      setCancelError(failure instanceof Error ? failure.message : "No se pudo cancelar la corrida");
      setCancelling(false);
    }
  };

  return { run, generations, error, isLoading, reload, cancel, cancelError, isCancelling };
}
