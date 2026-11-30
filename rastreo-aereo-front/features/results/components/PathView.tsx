"use client";

import { ArrowLeft, Download } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { getRun } from "@/features/runs/services/run.service";
import { AppButton } from "@/shared/components/AppButton";
import { Card } from "@/shared/components/Card";
import { EmptyState } from "@/shared/components/Feedback";
import { NavButton } from "@/shared/components/NavButton";
import { Pill } from "@/shared/components/Pill";
import { useResource } from "@/shared/lib/useResource";
import { getManeuvers, getResults, PROFILE_IDS, PROFILE_LABEL, type ApiManeuver, type ProfileId } from "../services/results.service";
import { ResultsGate } from "./ResultsGate";
import { ResultsSkeleton } from "./ResultsSkeleton";

type PathPoint = { x: number; y: number; z: number | null; v: number };

const fmt = (value: number | null) => (value === null ? "—" : value.toFixed(2));
const lineOf = (point: PathPoint) => `(${fmt(point.x)}, ${fmt(point.y)}, ${fmt(point.z)}, ${point.v.toFixed(2)})`;

function pathOf(maneuvers: ApiManeuver[]): PathPoint[] {
  if (maneuvers.length === 0) return [];
  const points = maneuvers.map((m) => ({ x: m.x0, y: m.y0, z: m.z0, v: m.speed_cruise_ms }));
  const last = maneuvers[maneuvers.length - 1];
  return [...points, { x: last.x1, y: last.y1, z: last.z1, v: 0 }];
}

export function PathView({ id }: { id: string }) {
  const [profileId, setProfileId] = useState<ProfileId>("balanced");
  const [drone, setDrone] = useState(1);

  const loadBase = useCallback(async () => {
    const run = await getRun(id);
    return { run, results: run.status === "completed" ? await getResults(id) : null };
  }, [id]);
  const base = useResource(loadBase);
  const run = base.data?.run;
  const solutionId = base.data?.results?.profiles[profileId]?.id;
  const droneCount = run?.drones ?? 1;
  const index = Math.min(Math.max(1, drone), droneCount) - 1;

  const loadPath = useCallback(async () => {
    if (solutionId === undefined || run?.compact) return null;
    return pathOf(await getManeuvers(id, solutionId, index));
  }, [id, solutionId, index, run?.compact]);
  const path = useResource(loadPath);
  const points = useMemo(() => path.data ?? [], [path.data]);
  const text = points.map(lineOf).join("\n");

  const download = () => {
    const rows = ["punto,x,y,z,velocidad", ...points.map((p, i) => `${i},${p.x},${p.y},${p.z ?? ""},${p.v}`)];
    const url = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `recorrido-corrida-${id}-dron-${index + 1}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ResultsGate run={run} error={base.error ?? path.error} isLoading={base.isLoading} reload={() => (base.reload(), path.reload())} skeleton={<ResultsSkeleton />}>
      {(current) => (
        <div className="flex flex-col gap-3 px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold">Recorrido · {current.scenarioName}</h1>
              <p className="text-xs text-ra-mut">Cada punto es (x, y, z, velocidad hacia el siguiente punto). x e y en metros, z es la altitud absoluta en metros (relieve más altura de vuelo) y la velocidad en m/s.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {PROFILE_IDS.map((key) => (
                <Pill key={key} active={key === profileId} onClick={() => setProfileId(key)}>{PROFILE_LABEL[key]}</Pill>
              ))}
              <NavButton href={`/corridas/${id}/resultados/detalle`} tone="ghost"><ArrowLeft className="size-4" /> Volver al detalle</NavButton>
            </div>
          </div>
          {current.compact ? (
            <EmptyState title="Corrida compacta">No se guardan las posiciones de las maniobras en corridas de este tamaño.</EmptyState>
          ) : (
            <Card className="flex flex-col gap-2 px-3.5 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs text-ra-mut">
                  Dron (1 a {droneCount})
                  <input
                    type="number"
                    min={1}
                    max={droneCount}
                    value={drone}
                    onChange={(event) => setDrone(Number(event.target.value) || 1)}
                    className="w-24 rounded border border-ra-line bg-background px-2 py-1 text-foreground"
                  />
                </label>
                <div className="flex gap-2">
                  <AppButton tone="ghost" onPress={() => navigator.clipboard.writeText(text)}>Copiar</AppButton>
                  <AppButton tone="ghost" onPress={download}><Download className="size-4" /> CSV</AppButton>
                </div>
              </div>
              <div className="max-h-[60vh] overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-ra-panel text-ra-mut">
                    <tr>{["Punto", "x (m)", "y (m)", "z (m)", "v (m/s)", "Formato"].map((t) => <th key={t} className="py-1.5 pr-4 font-medium">{t}</th>)}</tr>
                  </thead>
                  <tbody className="font-mono">
                    {points.map((point, i) => (
                      <tr key={i}>
                        <td className="pr-4">{i}</td>
                        <td className="pr-4">{fmt(point.x)}</td>
                        <td className="pr-4">{fmt(point.y)}</td>
                        <td className="pr-4">{fmt(point.z)}</td>
                        <td className="pr-4">{point.v.toFixed(2)}</td>
                        <td className="text-ra-mut">{lineOf(point)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}
    </ResultsGate>
  );
}
