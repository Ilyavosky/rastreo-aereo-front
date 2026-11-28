"use client";

import { Pause, Play } from "lucide-react";
import { useMemo, useState } from "react";
import { Pill } from "@/shared/components/Pill";
import { droneColor } from "@/shared/map/droneColor";
import { MapView } from "@/shared/map/MapView";
import { MapViewToggle } from "@/shared/map/MapViewToggle";
import { SquareFit } from "@/shared/map/SquareFit";
import { useMapView } from "@/shared/map/useMapView";
import { Map3D } from "@/shared/map3d/Map3D";
import type { Trajectory } from "../services/results.service";

export function DetailMap({ trajectory }: { trajectory: Trajectory }) {
  const [swath, setSwath] = useState(true);
  const [priority, setPriority] = useState(false);
  const [flying, setFlying] = useState(true);
  const { isRelief } = useMapView();
  const { config, drones } = trajectory;
  const routes = useMemo(() => drones.map((drone) => drone.route), [drones]);
  const flightSeconds = useMemo(() => drones.map((drone) => drone.timeS), [drones]);

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <MapViewToggle />
      <div className="flex flex-wrap items-center gap-2">
        {drones.map((drone, i) => (
          <span key={i} className="rounded-full border border-ra-line bg-ra-panel px-2.5 py-1.5 text-xs font-medium" style={{ color: droneColor(i) }}>● Dron {i + 1}</span>
        ))}
        <Pill active={swath} onClick={() => setSwath((v) => !v)}>Franja de cobertura</Pill>
        <Pill active={priority} onClick={() => setPriority((v) => !v)}>Prioridad</Pill>
        <Pill active={flying} onClick={() => setFlying((v) => !v)}>
          <span className="flex items-center gap-1.5">
            {flying ? <Pause className="size-3.5" /> : <Play className="size-3.5" />} Simular vuelo
          </span>
        </Pill>
      </div>
      {isRelief ? (
        <Map3D config={config} routes={routes} flightSeconds={flightSeconds} flying={flying} swath={swath} priority={priority} />
      ) : (
        <SquareFit>
          <MapView config={config} routes={routes} swath={swath} priority={priority} waypoints flying={flying} flightSeconds={flightSeconds} />
        </SquareFit>
      )}
      <div className="grid gap-2.5 sm:grid-cols-3">
        {drones.map((drone, i) => (
          <div key={i} className="rounded-lg border bg-ra-panel p-3" style={{ borderColor: droneColor(i) }}>
            <h3 className="text-[13px] font-semibold" style={{ color: droneColor(i) }}>Dron {i + 1} · {drone.droneName}</h3>
            <p className="text-xs text-ra-mut">{drone.cameraName}</p>
            <p className="font-mono text-xs">{(drone.timeS / 60).toFixed(1)} min · {drone.energyWh.toFixed(1)} Wh</p>
            <p className="font-mono text-xs text-ra-mut">{drone.avgSpeedMs.toFixed(1)} m/s medios · altura media {drone.meanHeightM.toFixed(0)} m · batería {drone.batteryRemainingPct.toFixed(0)} %</p>
          </div>
        ))}
      </div>
    </div>
  );
}
