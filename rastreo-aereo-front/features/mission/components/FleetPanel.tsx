"use client";

import { FormInput } from "@/shared/components/FormInput";
import { labelOf, MODALITY, SIZE_CLASS } from "@/features/catalogs/config/catalogs";
import type { MissionData } from "../hooks/useMission";
import type { MissionForm } from "../hooks/useMissionForm";
import { EquipmentCheck } from "./EquipmentCheck";

export function FleetPanel({ data, form }: { data: MissionData; form: MissionForm }) {
  return (
    <section aria-label="Flota" className="flex flex-col gap-3">
      <FormInput label="Cantidad de drones" value={form.params.drones} error={form.errors.drones} onChange={(v) => form.setParam("drones", v)} />
      <p className="text-xs text-ra-mut">El algoritmo decide qué tipo de dron y de cámara lleva cada uno entre los que marques.</p>

      <div className="flex items-baseline justify-between">
        <h3 className="text-xs font-medium text-ra-mut">Drones disponibles</h3>
        <span className="font-mono text-xs font-medium text-ra-teal">{form.droneIds.length} de {data.drones.length}</span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {data.drones.map((drone) => (
          <li key={drone.id}>
            <EquipmentCheck
              name={drone.name}
              detail={`${labelOf(SIZE_CLASS, drone.sizeClass)} · ${drone.batteryWh} Wh · ${drone.vMax} m/s · alcance ${drone.displacementRangeKm.toFixed(1)} km`}
              checked={form.droneIds.includes(drone.id)}
              onToggle={() => form.toggleDrone(drone.id)}
            />
          </li>
        ))}
      </ul>
      {form.errors.droneTypes ? <p role="alert" className="text-xs text-ra-red">{form.errors.droneTypes}</p> : null}

      <div className="flex items-baseline justify-between">
        <h3 className="text-xs font-medium text-ra-mut">Cámaras disponibles</h3>
        <span className="font-mono text-xs font-medium text-ra-teal">{form.cameraIds.length} de {data.cameras.length}</span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {data.cameras.map((camera) => (
          <li key={camera.id}>
            <EquipmentCheck
              name={camera.name}
              detail={`${labelOf(MODALITY, camera.modality)} · ${camera.widthPx} px · FOV ${camera.fovDeg.toFixed(0)}° · f ${camera.focalLengthMm.toFixed(1)} mm`}
              checked={form.cameraIds.includes(camera.id)}
              onToggle={() => form.toggleCamera(camera.id)}
            />
          </li>
        ))}
      </ul>
      {form.errors.cameraTypes ? <p role="alert" className="text-xs text-ra-red">{form.errors.cameraTypes}</p> : null}
    </section>
  );
}
