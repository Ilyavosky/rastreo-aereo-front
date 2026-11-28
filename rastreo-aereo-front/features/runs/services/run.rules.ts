import type { Run, RunStatus } from "./run.types";

export const STATUS_LABEL: Record<RunStatus, string> = {
  queued: "En cola",
  running: "En curso",
  completed: "Completada",
  failed: "Fallida",
  cancelled: "Cancelada",
};

export const STATUS_COLOR: Record<RunStatus, string> = {
  queued: "text-ra-blue",
  running: "text-ra-acc",
  completed: "text-ra-teal",
  failed: "text-ra-red",
  cancelled: "text-ra-mut",
};

export const isActive = (run: Pick<Run, "status">) => run.status === "running" || run.status === "queued";

export const isFinished = (run: Pick<Run, "status">) => !isActive(run);

export const progressOf = (run: Pick<Run, "progress">) => Math.round(run.progress * 100);
