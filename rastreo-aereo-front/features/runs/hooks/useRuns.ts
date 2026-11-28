"use client";

import { useEffect, useState } from "react";
import { useResource } from "@/shared/lib/useResource";
import { deleteRun, listRuns } from "../services/run.service";
import { isActive } from "../services/run.rules";
import type { RunStatus } from "../services/run.types";

export function useRuns() {
  const resource = useResource(listRuns);
  const [filter, setFilter] = useState<RunStatus | "all">("all");
  const [deletingId, setDeletingId] = useState<string>();
  const [deleteError, setDeleteError] = useState("");
  const { data, reload } = resource;
  const hasLive = data?.some(isActive);

  useEffect(() => {
    if (!hasLive) return;
    const timer = setTimeout(reload, 2000);
    return () => clearTimeout(timer);
  }, [hasLive, data, reload]);

  const remove = async (id: string) => {
    setDeletingId(id);
    setDeleteError("");
    try {
      await deleteRun(id);
      reload();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "No se pudo eliminar la corrida");
    } finally {
      setDeletingId(undefined);
    }
  };

  return {
    ...resource,
    filter,
    setFilter,
    visible: data?.filter((run) => filter === "all" || run.status === filter) ?? [],
    deletingId,
    deleteError,
    remove,
  };
}
