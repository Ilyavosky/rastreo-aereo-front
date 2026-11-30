"use client";

import { ChartScatter } from "lucide-react";
import { EmptyState } from "@/shared/components/Feedback";
import { formatInt } from "@/shared/lib/numbers";
import { NavButton } from "@/shared/components/NavButton";
import { Pill } from "@/shared/components/Pill";
import { useResults } from "../hooks/useResults";
import { comparisonNote, PROFILE_IDS, PROFILE_LABEL, type Trajectory } from "../services/results.service";
import { MethodCard } from "./MethodCard";
import { MetricBars } from "./MetricBars";
import { AdjustmentsNotice } from "./AdjustmentsNotice";
import { ResultsGate } from "./ResultsGate";
import { ResultsSkeleton } from "./ResultsSkeleton";

const routesOf = (trajectory: Trajectory) => trajectory.drones.map((drone) => drone.route);

export function ComparisonView({ id }: { id: string }) {
  const { run, results, flights, error, isLoading, reload, profileId, setProfileId } = useResults(id);
  const label = PROFILE_LABEL[profileId].toLowerCase();

  return (
    <ResultsGate run={run} error={error} isLoading={isLoading} reload={reload} skeleton={<ResultsSkeleton />}>
      {(current) => {
        const ga = results?.profiles[profileId];
        if (!results) return <ResultsSkeleton />;
        if (!ga) return <EmptyState title="Esta corrida no guardó soluciones">Es una corrida anterior al ajuste automático. Vuelve a ejecutarla desde Misión.</EmptyState>;
        if (!flights && !current.compact) return <ResultsSkeleton />;
        const grid = results.baselines.grid;
        const random = results.baselines[`random_${profileId}`];
        const note = comparisonNote(ga, grid);

        return (
          <div className="flex flex-col gap-3 px-4 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-semibold">Resultados · {current.scenarioName}</h1>
                <p className="text-xs text-ra-mut">{formatInt(current.drones)} drones · {formatInt(current.points)} puntos · {current.generations} generaciones · población {current.population}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {PROFILE_IDS.map((key) => (
                  <Pill key={key} active={key === profileId} onClick={() => setProfileId(key)}>{PROFILE_LABEL[key]}</Pill>
                ))}
                <span className="w-2" />
                {current.compact ? null : <NavButton href={`/corridas/${id}/resultados/recorrido`} tone="ghost">Ver recorrido</NavButton>}
                <NavButton href={`/corridas/${id}/resultados/detalle`} tone="ghost"><ChartScatter className="size-4" /> {current.compact ? "Ver Pareto y tabla" : "Ver rutas y Pareto"}</NavButton>
              </div>
            </div>
            <AdjustmentsNotice results={results} />
            {current.compact || !flights ? (
              <p className="rounded-lg border border-ra-line bg-ra-panel p-3 text-xs text-ra-mut">
                Corrida compacta: el algoritmo se calculó completo; por el tamaño no se guardan rutas ni mapas. Estas son las métricas que produjo.
              </p>
            ) : (
            <div className="ra-stagger grid gap-3 lg:grid-cols-3">
              <MethodCard title={`AG · ${label}`} color="text-ra-acc" config={flights.ga.config} metrics={{ ...ga, routes: routesOf(flights.ga) }} />
              {grid && flights.grid ? <MethodCard title="Barrido en cuadrícula" color="text-ra-yellow" config={flights.grid.config} metrics={{ ...grid, routes: routesOf(flights.grid) }} /> : null}
              {random && flights.random ? <MethodCard title={`Azar · ${label}`} color="text-ra-mut" config={flights.random.config} metrics={{ ...random, routes: routesOf(flights.random) }} /> : null}
            </div>
            )}
            <div className="ra-stagger grid gap-3 lg:grid-cols-3">
              <MetricBars title="Detección R_de (%) · más es mejor" metric="rde" rows={results.rows} selected={profileId} />
              <MetricBars title="Tiempo (min) · menos es mejor" metric="time" rows={results.rows} selected={profileId} />
              <MetricBars title="Energía (Wh) · menos es mejor" metric="energy" rows={results.rows} selected={profileId} />
            </div>
            {note ? <p className="text-xs text-ra-yellow">{note}</p> : null}
            <p className="text-[11px] text-ra-mut">La energía suma base, arrastre, ascenso y aceleración. La cámara se alimenta de su propia batería y se controla aparte. El tiempo de cada dron incluye la parte vertical.</p>
          </div>
        );
      }}
    </ResultsGate>
  );
}
