import { TriangleAlert } from "lucide-react";
import type { Results } from "../services/results.service";

const format = (value: number) => Number(value.toFixed(2)).toString();

export function AdjustmentsNotice({ results }: { results: Results }) {
  if (results.adjustments.length === 0 && results.feasible) return null;
  return (
    <div role="status" className="flex flex-col gap-1 rounded-lg border border-ra-yellow/40 bg-ra-panel p-3 text-xs">
      <span className="flex items-center gap-1.5 font-medium text-ra-yellow"><TriangleAlert className="size-4" /> Resultado con valores ajustados</span>
      {results.adjustments.map((item) => (
        <span key={item.key} className="text-ra-mut">
          {item.label}: pediste {format(item.requested)} {item.unit} y no había solución factible; se calculó con {format(item.applied)} {item.unit}, el valor alcanzable más cercano.
        </span>
      ))}
      {results.feasible ? null : (
        <span className="text-ra-mut">
          Ninguna ruta cumplió todas las restricciones, ni siquiera con los ajustes. Se muestran las rutas que menos las violan; la batería o el frenado de los drones elegidos no alcanzan para esta misión.
        </span>
      )}
    </div>
  );
}
