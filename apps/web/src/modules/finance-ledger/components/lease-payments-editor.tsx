import type { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { emptyGroup, paymentList, rhythms, type LeaseChangeFormValues, type LeaseFormValues } from "../lib/leases";
import { statementAmount } from "../lib/statements";

const rowFields = (index: number, currency: string) => [
  { type: InputTypes.NUMBER, name: `groups.${index}.amount`, label: `Payment${currency ? `, in ${currency}` : ""}`, min: 0, required: true } as const, { type: InputTypes.DATE, name: `groups.${index}.first`, label: "First on", required: true } as const,
  { type: InputTypes.SELECT, name: `groups.${index}.every`, label: "How often", mode: "single", source: "sync", options: [...rhythms], required: true } as const, { type: InputTypes.NUMBER, name: `groups.${index}.times`, label: "How many", min: 1, required: true } as const];

interface EditorProps { symbol: string | null; error: string | undefined; rows: { rowId: string }[]; total: number; count: number; add: () => void; remove: (index: number) => void; children: (index: number) => ReactNode }
function Editor({ symbol, error, rows, total, count, add, remove, children }: EditorProps) {
  return <section aria-label="Payments" className="space-y-3 rounded-lg border bg-card p-4"><div className="flex items-center justify-between gap-2"><div><h2 className="font-semibold">Payments</h2><p className="text-sm text-muted-foreground">One row for payments of the same amount. Add a row when the rent rises, or for buying it on the last day.</p></div>
    <Button type="button" size="sm" variant="outline" onClick={add}><Plus />Add row</Button></div>
    {rows.map((row, index) => <div key={row.rowId} role="group" aria-label={`Payments ${index + 1}`} className="flex items-end gap-2">{children(index)}<Button type="button" size="icon-sm" variant="ghost" className="mb-1" aria-label={`Remove payments ${index + 1}`} disabled={rows.length <= 1} onClick={() => remove(index)}><Trash2 /></Button></div>)}
    <p role="status" className="text-right text-sm">{count} {count === 1 ? "payment" : "payments"}, together {statementAmount(total, symbol)}</p>{error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}</section>;
}

/** The payments of a new lease, in rows of equal amounts. */
export function LeasePaymentsEditor({ form, currency, symbol }: { form: UseFormReturn<LeaseFormValues>; currency: string; symbol: string | null }) {
  const rows = useFieldArray({ control: form.control, name: "groups", keyName: "rowId" }); const payments = paymentList(form.watch("groups")); const fields = (index: number): WizardField<LeaseFormValues>[] => rowFields(index, currency);
  return <Editor symbol={symbol} error={form.formState.errors.groups?.message ?? form.formState.errors.groups?.root?.message} rows={rows.fields} count={payments.length} total={payments.reduce((sum, item) => sum + item.amount, 0)} add={() => rows.append(emptyGroup(null))} remove={rows.remove}>{(index) => <FormWizard form={form} fields={fields(index)} className="min-w-0 flex-1 md:grid-cols-4" />}</Editor>;
}
/** The payments of a changed contract, from the day it changes. */
export function LeaseChangePaymentsEditor({ form, currency, symbol }: { form: UseFormReturn<LeaseChangeFormValues>; currency: string; symbol: string | null }) {
  const rows = useFieldArray({ control: form.control, name: "groups", keyName: "rowId" }); const payments = paymentList(form.watch("groups")); const fields = (index: number): WizardField<LeaseChangeFormValues>[] => rowFields(index, currency);
  return <Editor symbol={symbol} error={form.formState.errors.groups?.message ?? form.formState.errors.groups?.root?.message} rows={rows.fields} count={payments.length} total={payments.reduce((sum, item) => sum + item.amount, 0)} add={() => rows.append(emptyGroup(null))} remove={rows.remove}>{(index) => <FormWizard form={form} fields={fields(index)} className="min-w-0 flex-1 md:grid-cols-4" />}</Editor>;
}
