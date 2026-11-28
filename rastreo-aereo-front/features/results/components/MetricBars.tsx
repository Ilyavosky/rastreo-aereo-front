"use client";

import { motion, useReducedMotion } from "motion/react";
import { Card } from "@/shared/components/Card";
import type { Metrics, ProfileId, Row } from "../services/results.service";

type Props = { title: string; metric: keyof Metrics; rows: Row[]; selected: ProfileId };

const FILL = { ga: "bg-ra-acc", grid: "bg-ra-yellow", random: "bg-ra-mut" };

export function MetricBars({ title, metric, rows, selected }: Props) {
  const reduce = useReducedMotion();
  const max = Math.max(...rows.map((row) => row[metric]), 1);

  return (
    <Card className="flex flex-col gap-1 p-3">
      <h3 className="text-xs font-semibold">{title}</h3>
      {rows.map((row) => {
        const active = row.profile === selected;
        const width = `${(row[metric] / max) * 100}%`;
        return (
          <div key={row.id} className="flex items-center gap-2 text-[11px]">
            <span className={`w-[100px] shrink-0 ${active ? "font-semibold" : "text-ra-mut"}`}>{row.short}</span>
            <span className="flex-1">
              <motion.span initial={{ width: reduce ? width : "0%" }} animate={{ width }} transition={{ duration: reduce ? 0 : 0.7, ease: "easeOut" }} className={`block h-[9px] rounded-[3px] ${FILL[row.kind]} ${active || row.kind === "grid" ? "" : "opacity-40"}`} />
            </span>
            <span className="w-10 text-right font-mono">{row[metric].toFixed(1)}</span>
          </div>
        );
      })}
    </Card>
  );
}
