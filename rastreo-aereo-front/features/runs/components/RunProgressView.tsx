"use client";

import { X } from "lucide-react";
import { useMemo } from "react";
import { AppButton } from "@/shared/components/AppButton";
import { formatInt } from "@/shared/lib/numbers";
import { Card } from "@/shared/components/Card";
import { TriangleAlert } from "lucide-react";
import { ErrorState } from "@/shared/components/Feedback";
import { NavButton } from "@/shared/components/NavButton";
import { MapView } from "@/shared/map/MapView";
import { MapViewToggle } from "@/shared/map/MapViewToggle";
import { previewRoutes } from "@/shared/map/previewRoutes";
import { SquareFit } from "@/shared/map/SquareFit";
import { useMapView } from "@/shared/map/useMapView";
import { Map3D } from "@/shared/map3d/Map3D";
import { useRunProgress } from "../hooks/useRunProgress";
import { isActive, progressOf, STATUS_LABEL } from "../services/run.rules";
import type { Generation } from "../services/run.types";
import { ConvergenceCard, type Series } from "./ConvergenceCard";
import { RunProgressSkeleton } from "./RunProgressSkeleton";

const FLIGHT_SECONDS: number[] = [];

const seriesOf = (generations: Generation[]): Series[] => [
  { key: "rde", label: "Mejor R_de (%)", color: "#3ccfb4", digits: 1, values: generations.map((g) => g.bestRde) },
  { key: "time", label: "Mejor tiempo (min)", color: "#5aa9ff", digits: 1, values: generations.map((g) => g.bestTime) },
  { key: "energy", label: "Mejor energía (Wh)", color: "#f2c14e", digits: 1, values: generations.map((g) => g.bestEnergy) },
  { key: "hv", label: "Hipervolumen", color: "#ff7a45", digits: 2, values: generations.map((g) => g.hypervolume) },
];

export function RunProgressView({ id }: { id: string }) {
  const { run, generations, error, isLoading, reload, cancel, cancelError, isCancelling } = useRunProgress(id);
  const { isRelief } = useMapView();
  const config = run?.scenario;
  const drones = run?.drones ?? 0;
  const points = run?.points ?? 0;
  const routes = useMemo(() => (config ? previewRoutes(config, drones, points) : []), [config, drones, points]);
  const series = useMemo(() => seriesOf(generations), [generations]);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (isLoading || !run) return <RunProgressSkeleton />;
  if (run.status === "failed") {
    return (
      <div className="flex flex-1 flex-col items-center gap-5 p-8">
        <div className="flex w-full max-w-xl flex-col gap-1 text-center">
          <h1 className="text-[22px] font-semibold">Corrida #{run.id} fallida</h1>
          <p className="text-[13px] text-ra-mut">
            {run.scenarioName} · {formatInt(run.drones)} drones · {formatInt(run.points)} puntos · población {formatInt(run.population)} · {formatInt(run.generations)} generaciones · semilla {run.seed}
          </p>
        </div>
        <Card className="flex w-full max-w-xl flex-col items-center gap-3 p-6 text-center">
          <TriangleAlert className="size-8 text-ra-red" />
          <p role="alert" className="text-sm">{run.error ?? "La corrida falló"}</p>
        </Card>
        <div className="flex flex-wrap justify-center gap-3">
          <NavButton href="/corridas" tone="ghost">Volver a corridas</NavButton>
          <NavButton href="/mision">Repetir con otros valores</NavButton>
        </div>
      </div>
    );
  }

  const percent = progressOf(run);
  const running = isActive(run);
  const feasible = generations.at(-1)?.nFeasible ?? 0;

  return (
    <div className="grid flex-1 gap-5 p-5 lg:grid-cols-[1fr_420px]">
      <div className="flex min-w-0 flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-semibold">{running ? "Corrida en curso" : `Corrida #${run.id}`}</h1>
            <p className="text-[13px] text-ra-mut">{run.scenarioName} · {formatInt(run.drones)} drones · {formatInt(run.points)} puntos · semilla {run.seed}</p>
          </div>
          {running ? (
            <AppButton tone="danger" onPress={cancel} isPending={isCancelling}>
              {isCancelling ? null : <X className="size-4" />} Cancelar corrida
            </AppButton>
          ) : run.status === "completed" ? (
            <NavButton href={`/corridas/${run.id}/resultados`}>Ver resultados</NavButton>
          ) : null}
        </div>
        <Card className="flex flex-col gap-2.5 p-4">
          <div className="flex justify-between font-mono text-[13px] font-medium">
            <span>Generación {run.generation} de {run.generations} · estado: {STATUS_LABEL[run.status].toLowerCase()}</span>
            <span className="text-ra-acc">{percent} %</span>
          </div>
          <div role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded bg-background">
            <div className={`h-full rounded bg-ra-acc transition-[width] duration-200 ease-linear ${running ? "animate-pulse motion-reduce:animate-none" : ""}`} style={{ width: `${percent}%` }} />
          </div>
          <p className="text-xs text-ra-mut">La búsqueda llega hasta 90 %; el resto son las líneas base (cuadrícula y azar).</p>
        </Card>
        {cancelError ? <p role="alert" className="text-xs text-ra-red">{cancelError}</p> : null}
        {run.compact ? (
          <Card className="flex flex-1 items-center justify-center p-6">
            <p className="max-w-md text-center text-sm text-ra-mut">
              Corrida compacta: el algoritmo se calcula completo, pero por el tamaño no se dibuja mapa ni rutas. Sigue la convergencia a la derecha.
            </p>
          </Card>
        ) : (
        <Card className="flex flex-1 flex-col items-center gap-2 p-3">
          <div className="flex w-full justify-end">
            <MapViewToggle />
          </div>
          {run.scenario ? (
            isRelief ? (
              <Map3D config={run.scenario} routes={routes} flightSeconds={FLIGHT_SECONDS} flying={running} />
            ) : (
              <SquareFit>
                <MapView config={run.scenario} routes={routes} faint waypoints flying={running} />
              </SquareFit>
            )
          ) : (
            <p className="p-6 text-sm text-ra-mut">El escenario de esta corrida ya no existe.</p>
          )}
          <p className="text-[11px] text-ra-mut">Vista previa ilustrativa: las rutas reales se entregan al terminar la corrida.</p>
        </Card>
        )}
      </div>
      <div className="ra-stagger flex flex-col gap-3">
        {series.map((item) => <ConvergenceCard key={item.key} series={item} />)}
        <Card className="flex justify-between p-3.5">
          <span className="text-xs font-medium text-ra-mut">Soluciones factibles</span>
          <span className="font-mono text-sm font-medium">{formatInt(feasible)} / {formatInt(run.population)}</span>
        </Card>
      </div>
    </div>
  );
}
