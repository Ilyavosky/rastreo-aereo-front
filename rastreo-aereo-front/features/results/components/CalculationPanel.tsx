"use client";

import { useCallback, useState } from "react";
import { Card } from "@/shared/components/Card";
import { useResource } from "@/shared/lib/useResource";
import { getCalculation, type Constraint } from "../services/results.service";

const num = (value: number | boolean | undefined) => (typeof value === "number" ? Number(value.toFixed(3)).toString() : String(value ?? ""));

function Row({ label, value, formula }: { label: string; value: string; formula?: string }) {
  return (
    <tr>
      <td className="py-1 pr-3 text-ra-mut">{label}</td>
      <td className="py-1 pr-3 font-mono">{value}</td>
      <td className="py-1 font-mono text-[11px] text-ra-mut">{formula}</td>
    </tr>
  );
}

const check = (label: string, item: Constraint) => (
  <Row key={label} label={label} value={`${num(item.value)} ${item.satisfied ? "cumple" : "no cumple"}`} formula={item.formula} />
);

export function CalculationPanel({ runId, solutionId, drones }: { runId: string; solutionId: number; drones: number }) {
  const [drone, setDrone] = useState(0);
  const load = useCallback(() => getCalculation(runId, solutionId), [runId, solutionId]);
  const { data, error } = useResource(load);
  const item = data?.drones[drone];
  const f = data?.formulas ?? {};

  return (
    <Card className="flex flex-col gap-2 px-3.5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Detalle del cálculo</h2>
        <label className="flex items-center gap-2 text-xs text-ra-mut">
          Dron
          <select className="rounded border border-ra-line bg-background px-2 py-1 text-foreground" value={drone} onChange={(event) => setDrone(Number(event.target.value))}>
            {Array.from({ length: Math.min(drones, 200) }, (_, index) => <option key={index} value={index}>{index + 1}</option>)}
          </select>
        </label>
      </div>
      {error ? <p role="alert" className="text-xs text-ra-red">{error}</p> : null}
      {data && item ? (
        <div className="max-h-96 overflow-auto">
          <table className="w-full text-left text-xs">
            <tbody>
              <Row label="Dron / cámara" value={`${item.drone.name} / ${item.camera.name}`} />
              <Row label="FOV (°)" value={num(item.optics.fov_deg)} formula={f.fov_deg} />
              <Row label="Altura máx. de detección (m)" value={num(item.optics.h_detect_max_m)} formula={f.h_detect_max_m} />
              <Row label="Ancho de barrido a altura media (m)" value={num(item.optics.swath_at_mean_height_m)} formula={f.swath_m} />
              <Row label="Tiempo (s)" value={num(item.flight.time_s)} formula={f.time_s} />
              <Row label="Energía base (Wh)" value={num(item.energy.base_wh)} formula={f.energy_base_wh} />
              <Row label="Energía arrastre (Wh)" value={num(item.energy.drag_wh)} formula={f.energy_drag_wh} />
              <Row label="Energía ascenso (Wh)" value={num(item.energy.climb_wh)} formula={f.energy_climb_wh} />
              <Row label="Energía aceleración (Wh)" value={num(item.energy.accel_wh)} formula={f.energy_accel_wh} />
              {check("Batería", item.constraints.battery)}
              {check("Cámara", item.constraints.camera)}
              {check("Frenado", item.constraints.stop)}
              {item.constraints.forbidden && check("Zonas prohibidas", item.constraints.forbidden)}
              {check("Separación entre drones", data.separation)}
              <Row label="Razón R_de (%)" value={num(data.objectives.r_de)} formula={f.r_de} />
              <Row label="Detectada / explorada (%)" value={num(data.objectives.detection_over_explored_pct)} formula={f.detection_over_explored_pct} />
            </tbody>
          </table>
        </div>
      ) : null}
    </Card>
  );
}
