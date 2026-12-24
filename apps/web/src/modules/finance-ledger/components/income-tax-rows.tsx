import type { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { newRow, type IncomeTaxValues } from "../lib/tax-forms";

type ListName = "adjustments" | "shares" | "losses" | "differences";
type Form = UseFormReturn<IncomeTaxValues>;

function Rows({ title, hint, add, count, empty, onAdd, children }: { title: string; hint: string; add: string; count: number; empty: string; onAdd: () => void; children: ReactNode }) {
  return <section aria-label={title} className="space-y-3 rounded-lg border bg-card p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h2 className="text-sm font-semibold">{title}</h2><p className="text-xs text-muted-foreground">{hint}</p></div>
    <Button type="button" size="sm" variant="outline" onClick={onAdd}><Plus />{add}</Button></div>{count ? children : <p className="text-sm text-muted-foreground">{empty}</p>}</section>;
}

/** One list of the income tax form: a row of fields for each thing a person adds to the books. */
export function IncomeTaxRows({ form, name, codes, taxCurrency }: { form: Form; name: ListName; codes: readonly SelectOption[]; taxCurrency: string }) {
  const list = useFieldArray({ control: form.control, name });
  const fields = (index: number): WizardField<IncomeTaxValues>[] => name === "adjustments" ? [
    { type: InputTypes.TEXT, name: `adjustments.${index}.name`, label: "Name", required: true }, { type: InputTypes.NUMBER, name: `adjustments.${index}.amount`, label: "Amount", required: true, description: "Below zero lowers the income for tax." },
    { type: InputTypes.TEXT, name: `adjustments.${index}.reason`, label: "Reason", required: true }, { type: InputTypes.CHECKBOX, name: `adjustments.${index}.permanent`, label: "Never reverses" },
  ] : name === "shares" ? [
    { type: InputTypes.SELECT, name: `shares.${index}.code`, label: "Tax code", mode: "single", source: "sync", options: codes, required: true }, { type: InputTypes.NUMBER, name: `shares.${index}.amount`, label: "Income at this rate", required: true, min: 0 }, { type: InputTypes.TEXT, name: `shares.${index}.proof`, label: "Proof", required: true },
  ] : name === "losses" ? [
    { type: InputTypes.NUMBER, name: `losses.${index}.year`, label: "Year of the loss", required: true, min: 1990 }, { type: InputTypes.NUMBER, name: `losses.${index}.available`, label: "Still left of it", required: true, min: 0 }, { type: InputTypes.NUMBER, name: `losses.${index}.used`, label: "Used this year", required: true, min: 0 },
  ] : [
    { type: InputTypes.TEXT, name: `differences.${index}.name`, label: "Name", required: true }, { type: InputTypes.NUMBER, name: `differences.${index}.bookValue`, label: "Value in the books", required: true }, { type: InputTypes.NUMBER, name: `differences.${index}.taxValue`, label: "Value for tax", required: true },
    { type: InputTypes.CHECKBOX, name: `differences.${index}.inTaxCurrency`, label: `The value for tax is in ${taxCurrency}` }, { type: InputTypes.CHECKBOX, name: `differences.${index}.liability`, label: "This is a debt" },
  ];
  const words = { adjustments: { title: "Adjustments", hint: "What tax counts in another way than the books, such as capital allowances.", add: "Add adjustment", empty: "No adjustments.", row: "adjustment" }, shares: { title: "Income at another rate", hint: "Income without proof stays at the general rate.", add: "Add income", empty: "All income is at the general rate.", row: "income" },
    losses: { title: "Losses of earlier years", hint: "The country pack says how many years a loss can be used.", add: "Add loss", empty: "No losses are used.", row: "loss" }, differences: { title: "Deferred tax", hint: "What is worth another amount in the books than for tax on the last day.", add: "Add difference", empty: "No differences, so no deferred tax.", row: "difference" } }[name];
  const append = () => { if (name === "adjustments") list.append(newRow.adjustments); else if (name === "shares") list.append(newRow.shares); else if (name === "losses") list.append(newRow.losses); else list.append(newRow.differences); };
  return <Rows title={words.title} hint={words.hint} add={words.add} count={list.fields.length} empty={words.empty} onAdd={append}>
    {list.fields.map((row, index) => <div key={row.id} className="flex items-start gap-2 border-t pt-3"><div className="min-w-0 flex-1"><FormWizard form={form} fields={fields(index)} className="sm:grid-cols-2 lg:grid-cols-3" /></div>
      <Button type="button" size="icon" variant="ghost" aria-label={`Remove ${words.row} ${index + 1}`} onClick={() => list.remove(index)}><Trash2 /></Button></div>)}</Rows>;
}
