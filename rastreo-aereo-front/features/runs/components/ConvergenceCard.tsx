import { Card } from "@/shared/components/Card";

export type Series = { key: string; label: string; color: string; digits: number; values: (number | null)[] };

const W = 390;
const H = 100;

export function ConvergenceCard({ series }: { series: Series }) {
  const known = series.values.flatMap((value, i) => (value === null ? [] : [{ i, value }]));
  const low = Math.min(...known.map((p) => p.value));
  const span = Math.max(...known.map((p) => p.value)) - low || 1;
  const last = known.at(-1)?.value;
  const steps = Math.max(1, series.values.length - 1);
  const d = known.map((p, k) => `${k ? "L" : "M"}${(p.i / steps) * W} ${H - 6 - ((p.value - low) / span) * (H - 12)}`).join(" ");

  return (
    <Card className="flex flex-col gap-2 p-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium text-ra-mut">{series.label}</h3>
        <span className="font-mono text-lg font-medium" style={{ color: series.color }}>{last === undefined ? "—" : last.toFixed(series.digits)}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-[88px] w-full" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${2 + i * 32}H${W}`} stroke="#263643" />)}
        {d ? <path d={d} fill="none" stroke={series.color} strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" /> : null}
      </svg>
    </Card>
  );
}
