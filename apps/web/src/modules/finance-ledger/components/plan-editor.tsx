import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { amountOf } from "../lib/funding-forms";

export interface PlanRow { dueOn: Date | null; principal?: number | null | undefined }

/** Every repayment of a loan with a plan of its own. */
export function PlanEditor({ rows, message, onChange }: { rows: readonly PlanRow[]; message: string | undefined; onChange: (rows: PlanRow[]) => void }) {
  const change = (index: number, next: Partial<PlanRow>) => onChange(rows.map((row, place) => place === index ? { ...row, ...next } : row));
  const total = rows.reduce((sum, row) => sum + amountOf(row.principal), 0);
  return <fieldset className="space-y-2 rounded-md border p-3"><legend className="px-1 text-sm font-medium">Repayments</legend>
    {rows.map((row, index) => <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2">
      <DatePicker id={`plan-day-${index}`} label={`Day of repayment ${index + 1}`} value={row.dueOn ?? undefined} onChange={(day) => change(index, { dueOn: day ?? null })} />
      <Input type="number" min={0} step="any" aria-label={`Amount of repayment ${index + 1}`} placeholder="Amount" value={Number.isFinite(row.principal) ? String(row.principal) : ""} onChange={(event) => change(index, { principal: event.target.value === "" ? null : Number(event.target.value) })} />
      <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove repayment ${index + 1}`} onClick={() => onChange(rows.filter((_, place) => place !== index))}><Trash2 /></Button></div>)}
    <div className="flex flex-wrap items-center justify-between gap-2"><Button type="button" size="sm" variant="outline" onClick={() => onChange([...rows, { dueOn: null, principal: null }])}><Plus />Add repayment</Button>
      <span className="text-sm text-muted-foreground">Together {total.toLocaleString("en-US", { maximumFractionDigits: 6 })}</span></div>
    {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
  </fieldset>;
}
