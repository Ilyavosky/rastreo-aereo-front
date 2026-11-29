"use client";

import { useCallback, useState } from "react";
import { Card } from "@/shared/components/Card";
import { useResource } from "@/shared/lib/useResource";
import { getManeuvers } from "../services/results.service";

const KIND: Record<string, string> = { outbound: "Salida", search: "Búsqueda", return: "Regreso" };

export function ManeuversPanel({ runId, solutionId, drones }: { runId: string; solutionId: number; drones: number }) {
  const [drone, setDrone] = useState(0);
  const load = useCallback(() => getManeuvers(runId, solutionId, drone), [runId, solutionId, drone]);
  const { data, error } = useResource(load);

  return (
    <Card className="flex flex-col gap-2 px-3.5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Maniobras por tramo</h2>
        <label className="flex items-center gap-2 text-xs text-ra-mut">
          Dron
          <select className="rounded border border-ra-line bg-background px-2 py-1 text-foreground" value={drone} onChange={(event) => setDrone(Number(event.target.value))}>
            {Array.from({ length: Math.min(drones, 200) }, (_, index) => <option key={index} value={index}>{index + 1}</option>)}
          </select>
        </label>
      </div>
      {error ? <p role="alert" className="text-xs text-ra-red">{error}</p> : null}
      <div className="max-h-72 overflow-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-ra-panel text-ra-mut">
            <tr>{["#", "Tipo", "De (x, y, h)", "A (x, y, h)", "Dist. m", "Vel. m/s", "Acel. m/s²", "t inicio s", "t fin s", "Energía Wh", "Batería %"].map((t) => <th key={t} className="py-1.5 pr-3 font-medium">{t}</th>)}</tr>
          </thead>
          <tbody className="font-mono">
            {(data ?? []).map((m) => (
              <tr key={m.seq}>
                <td className="pr-3">{m.seq}</td>
                <td className="pr-3 font-sans">{KIND[m.kind] ?? m.kind}</td>
                <td className="pr-3">{m.x0.toFixed(0)}, {m.y0.toFixed(0)}, {m.h0.toFixed(0)}</td>
                <td className="pr-3">{m.x1.toFixed(0)}, {m.y1.toFixed(0)}, {m.h1.toFixed(0)}</td>
                <td className="pr-3">{m.distance_m.toFixed(0)}</td>
                <td className="pr-3">{m.speed_cruise_ms.toFixed(1)}</td>
                <td className="pr-3">{m.accel_ms2.toFixed(2)}</td>
                <td className="pr-3">{m.t_start_s.toFixed(1)}</td>
                <td className="pr-3">{m.t_end_s.toFixed(1)}</td>
                <td className="pr-3">{(m.energy_base_wh + m.energy_drag_wh + m.energy_climb_wh + m.energy_accel_wh).toFixed(2)}</td>
                <td className="pr-3">{m.battery_remaining_pct.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
