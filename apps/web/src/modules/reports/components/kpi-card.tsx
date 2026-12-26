import { kpiChange, kpiInputs, kpiText } from "../lib/kpi-report";
import type { Kpi } from "../schemas/kpi-report";

/** One KPI with the figures behind it. There are no targets or traffic lights: the company has not agreed any. */
export function KpiCard({ kpi, currency }: { kpi: Kpi; currency: string | null }) {
  const change = kpiChange(kpi), inputs = kpiInputs(kpi);
  return <li aria-label={kpi.name} className="flex min-w-0 flex-col gap-1 rounded-xl border bg-card p-4">
    <p className="text-xs text-muted-foreground">{kpi.name}</p>
    <p className="break-words text-2xl font-semibold leading-tight">{kpiText(kpi, kpi.value, currency)}</p>
    {kpi.missing ? <p className="text-xs">{kpi.missing}</p> : null}
    {kpi.previous !== null ? <p className="text-xs text-muted-foreground">Before: {kpiText(kpi, kpi.previous, currency)}{change ? ` (${change})` : null}</p> : null}
    {inputs.length ? <dl className="text-xs">{inputs.map((input) => <div key={input.label} className="flex justify-between gap-3"><dt className="text-muted-foreground">{input.label}</dt><dd className="shrink-0">{input.value}</dd></div>)}</dl> : null}
    {kpi.note ? <p className="text-xs">{kpi.note}</p> : null}
    <details className="mt-auto pt-1 text-xs"><summary className="w-fit cursor-pointer text-muted-foreground hover:text-foreground">How it is worked out</summary>
      <p className="mt-1">{kpi.formula}</p>{kpi.standard ? <p className="text-muted-foreground">Follows: {kpi.standard}</p> : null}</details>
  </li>;
}
