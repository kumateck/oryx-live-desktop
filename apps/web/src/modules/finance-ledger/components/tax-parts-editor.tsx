import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { emptyPart, type TaxCodeFormValues } from "../lib/tax-forms";

/** The taxes and levies inside a code, in the order they are worked out. */
export function TaxPartsEditor({ form }: { form: UseFormReturn<TaxCodeFormValues> }) {
  const list = useFieldArray({ control: form.control, name: "parts" }); const parts = form.watch("parts"); const problem = form.formState.errors.parts;
  const fields = (index: number): WizardField<TaxCodeFormValues>[] => {
    const before = parts.slice(0, index).map((item) => item.name.trim()).filter(Boolean).map((name) => ({ value: name, label: name }));
    return [
      { type: InputTypes.TEXT, name: `parts.${index}.name`, label: "Tax or levy", required: true }, { type: InputTypes.NUMBER, name: `parts.${index}.rate`, label: "Rate, %", min: 0, max: 100 },
      ...(before.length ? [{ type: InputTypes.SELECT, name: `parts.${index}.on`, label: "Also worked out on", mode: "multiple", source: "sync", options: before, placeholder: "Only the value" } as const] : []),
      { type: InputTypes.CHECKBOX, name: `parts.${index}.neverClaimed`, label: "Can never be claimed" },
    ];
  };
  return <section aria-label="Taxes and levies" className="space-y-2">
    <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">Taxes and levies</h3><Button type="button" size="sm" variant="outline" disabled={list.fields.length >= 12} onClick={() => list.append(emptyPart)}><Plus />Add</Button></div>
    {list.fields.map((row, index) => <div key={row.id} className="flex items-start gap-2 rounded-lg border p-3"><div className="min-w-0 flex-1"><FormWizard form={form} fields={fields(index)} className="sm:grid-cols-2" /></div>
      <Button type="button" size="icon" variant="ghost" aria-label={`Remove tax ${index + 1}`} disabled={list.fields.length === 1} onClick={() => list.remove(index)}><Trash2 /></Button></div>)}
    <p className="text-xs text-muted-foreground">Leave a rate empty only on an import, when the amount comes from the assessment.</p>
    {problem?.message ?? problem?.root?.message ? <p role="alert" className="text-sm text-destructive">{problem?.message ?? problem?.root?.message}</p> : null}
  </section>;
}
