"use client";

import { motion, useReducedMotion } from "motion/react";
import { Card } from "@/shared/components/Card";
import { PROFILE_IDS, PROFILE_LABEL, type ProfileId, type Results } from "../services/results.service";

const W = 700;
const H = 220;
const TICKS = [0, 1, 2, 3];

export function ParetoChart({ results, selected }: { results: Results; selected: ProfileId }) {
  const reduce = useReducedMotion();
  const profiles = PROFILE_IDS.flatMap((id) => (results.profiles[id] ? [{ ...results.profiles[id]!, key: id }] : []));
  const all = [...results.pareto, ...profiles, ...Object.values(results.baselines)];
  const low = Math.min(...all.map((p) => p.energy));
  const high = Math.max(...all.map((p) => p.energy));
  const top = Math.max(...all.map((p) => p.rde), 1);
  const spanX = high - low || 1;
  const x = (energy: number) => 40 + ((energy - low) / spanX) * (W - 60);
  const y = (rde: number) => H - 24 - (rde / top) * (H - 34);
  const { grid } = results.baselines;
  const randoms = Object.entries(results.baselines).filter(([key]) => key.startsWith("random_"));

  return (
    <Card className="flex flex-col gap-2 p-3.5">
      <h2 className="text-[13px] font-medium">Frente de Pareto: detección contra energía</h2>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Dispersión de detección contra energía">
        <g className="fill-ra-mut font-mono text-[10px]">
          {TICKS.map((i) => {
            const value = (top * i) / 3;
            return (
              <g key={i}>
                <path d={`M40 ${y(value)}H${W - 20}`} stroke="#263643" />
                <text x={8} y={y(value) + 3}>{value.toFixed(0)}</text>
              </g>
            );
          })}
          {TICKS.map((i) => {
            const energy = low + (spanX * i) / 3;
            return <text key={i} x={x(energy) - 14} y={H - 4}>{energy.toFixed(0)} Wh</text>;
          })}
        </g>
        {results.pareto.map((p) => <circle key={p.id} cx={x(p.energy)} cy={y(p.rde)} r={4} fill="#3ccfb4" fillOpacity={0.55} className="ra-appear" />)}
        {profiles.map((p) => (
          <g key={p.key}>
            {p.key === selected ? <circle cx={x(p.energy)} cy={y(p.rde)} r={9} fill="none" stroke="#ff7a45" strokeWidth={2} className="ra-ping" /> : null}
            <motion.circle cx={x(p.energy)} cy={y(p.rde)} initial={{ r: 0 }} animate={{ r: p.key === selected ? 9 : 6 }} transition={{ duration: reduce ? 0 : 0.3 }} fill={p.key === selected ? "#ff7a45" : "#3ccfb4"}>
              <title>{`${PROFILE_LABEL[p.key]}: ${p.rde.toFixed(1)} % · ${p.energy.toFixed(1)} Wh`}</title>
            </motion.circle>
          </g>
        ))}
        {randoms.map(([key, p]) => <path key={key} d={`M${x(p.energy) - 5} ${y(p.rde) - 5}l10 10m0-10l-10 10`} stroke="#8ca0af" strokeWidth={2.5} />)}
        {grid ? <rect x={x(grid.energy) - 6} y={y(grid.rde) - 6} width={12} height={12} fill="#f2c14e" /> : null}
      </svg>
      <p className="font-mono text-[11px] text-ra-mut">● AG (frente)   ◉ seleccionada   ■ cuadrícula   × azar</p>
    </Card>
  );
}
