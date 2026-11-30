"use client";

import { ArrowLeft } from "lucide-react";
import { NavButton } from "@/shared/components/NavButton";
import { AnimatedNumber } from "@/shared/motion/AnimatedNumber";
import { useResults } from "../hooks/useResults";
import { PROFILE_IDS, PROFILE_LABEL } from "../services/results.service";
import { EmptyState } from "@/shared/components/Feedback";
import { AdjustmentsNotice } from "./AdjustmentsNotice";
import { CalculationPanel } from "./CalculationPanel";
import { ManeuversPanel } from "./ManeuversPanel";
import { ComparisonTable } from "./ComparisonTable";
import { DetailMap } from "./DetailMap";
import { ParetoChart } from "./ParetoChart";
import { ResultsGate } from "./ResultsGate";
import { ResultsSkeleton } from "./ResultsSkeleton";

export function DetailView({ id }: { id: string }) {
  const { run, results, flights, error, isLoading, reload, profileId, setProfileId } = useResults(id);

  return (
    <ResultsGate run={run} error={error} isLoading={isLoading} reload={reload} skeleton={<ResultsSkeleton />}>
      {(current) =>
        !results || (!flights && !current.compact) ? (
          <ResultsSkeleton />
        ) : !results.profiles[profileId] ? (
          <EmptyState title="Esta corrida no guardó soluciones">Es una corrida anterior al ajuste automático. Vuelve a ejecutarla desde Misión.</EmptyState>
        ) : (
          <div className={`grid flex-1 gap-4 p-4 ${flights ? "xl:grid-cols-[650px_1fr]" : ""}`}>
            {flights ? <DetailMap trajectory={flights.ga} /> : null}
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-xl font-semibold">Resultados · {current.scenarioName}</h1>
                <div className="flex gap-2">
                  {current.compact ? null : <NavButton href={`/corridas/${id}/resultados/recorrido`} tone="ghost">Ver recorrido (x, y, z, v)</NavButton>}
                  <NavButton href={`/corridas/${id}/resultados`} tone="ghost"><ArrowLeft className="size-4" /> Volver a comparación</NavButton>
                </div>
              </div>
              <AdjustmentsNotice results={results} />
              <div className="ra-stagger grid gap-2.5 sm:grid-cols-3">
                {PROFILE_IDS.map((key) => {
                  const profile = results.profiles[key];
                  if (!profile) return null;
                  const active = key === profileId;
                  return (
                    <button key={key} type="button" aria-pressed={active} onClick={() => setProfileId(key)} className={`flex cursor-pointer flex-col gap-1.5 rounded-[10px] border p-3.5 text-left ${active ? "border-2 border-ra-acc bg-ra-panel2" : "border-ra-line bg-ra-panel"}`}>
                      <span className={`text-xs font-semibold ${active ? "text-ra-acc" : "text-ra-mut"}`}>{PROFILE_LABEL[key]}</span>
                      <span className="font-mono text-[28px] font-medium leading-none"><AnimatedNumber value={profile.rde} /> %</span>
                      <span className="font-mono text-xs text-ra-mut">{profile.time.toFixed(1)} min · {profile.energy.toFixed(1)} Wh{profile.feasible ? "" : " · no factible"}</span>
                      <span className="font-mono text-[11px] text-ra-mut">detectada / explorada {profile.detectionOverExplored.toFixed(1)} %</span>
                    </button>
                  );
                })}
              </div>
              <ParetoChart results={results} selected={profileId} />
              <ComparisonTable rows={results.rows} selected={profileId} />
              {current.compact || !results.profiles[profileId] ? null : (
                <>
                  <ManeuversPanel runId={id} solutionId={results.profiles[profileId].id} drones={current.drones} />
                  <CalculationPanel runId={id} solutionId={results.profiles[profileId].id} drones={current.drones} />
                </>
              )}
            </div>
          </div>
        )
      }
    </ResultsGate>
  );
}
