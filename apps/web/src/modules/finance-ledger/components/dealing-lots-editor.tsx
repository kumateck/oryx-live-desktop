import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useStockLoader } from "../hooks/use-dealing-choices";
import type { DealingFormValues } from "../lib/dealings";
import type { LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";

/** The seller's own batches, how much of each is sold and for how much. */
export function DealingLotsEditor({ form, company }: { form: UseFormReturn<DealingFormValues>; company: LedgerCompany }) {
  const rows = useFieldArray({ control: form.control, name: "lots", keyName: "rowId" }); const stock = useStockLoader(company); const total = form.watch("lots").reduce((sum, lot) => sum + (Number.isFinite(lot.amount) ? lot.amount : 0), 0); const wrong = form.formState.errors.lots;
  const fields = (index: number): WizardField<DealingFormValues>[] => [{ type: InputTypes.SELECT, name: `lots.${index}.lot`, label: "Batch", mode: "single", source: "async", loadOptions: stock, required: true, className: "md:col-span-3" },
    { type: InputTypes.NUMBER, name: `lots.${index}.quantity`, label: "Quantity", min: 0, required: true }, { type: InputTypes.NUMBER, name: `lots.${index}.amount`, label: "Price of the quantity", min: 0, required: true }];
  return <section aria-label="Batches" className="space-y-3 rounded-lg border bg-card p-4"><div className="flex items-center justify-between gap-2"><div><h2 className="font-semibold">Batches</h2><p className="text-sm text-muted-foreground">The buyer gets a batch with the same number and checks it like any other goods.</p></div>
    <Button type="button" size="sm" variant="outline" onClick={() => rows.append({ lot: null, quantity: Number.NaN, amount: Number.NaN })}><Plus />Add batch</Button></div>
    {rows.fields.map((row, index) => <div key={row.rowId} role="group" aria-label={`Batch ${index + 1}`} className="flex items-start gap-2"><FormWizard form={form} fields={fields(index)} className="min-w-0 flex-1 md:grid-cols-5" /><Button type="button" size="icon-sm" variant="ghost" className="mt-6" aria-label={`Remove batch ${index + 1}`} disabled={rows.fields.length <= 1} onClick={() => rows.remove(index)}><Trash2 /></Button></div>)}
    <p role="status" className="text-right text-sm">Together {statementAmount(Number(total.toFixed(10)), null)}</p>{wrong?.message ?? wrong?.root?.message ? <p role="alert" className="text-sm text-destructive">{wrong?.message ?? wrong?.root?.message}</p> : null}</section>;
}
