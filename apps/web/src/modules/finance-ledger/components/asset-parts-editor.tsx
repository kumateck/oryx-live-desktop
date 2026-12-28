import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { emptyPart, type AssetFormValues } from "../lib/asset-forms";
import { methods } from "../lib/assets";
import { planQuestions } from "../lib/plan-fields";

/** Major parts with a life of their own, such as the engine of a machine. They share the cost of the asset. */
export function AssetPartsEditor({ form, currency, bill, takeOn }: { form: UseFormReturn<AssetFormValues>; currency: string; bill: string; takeOn: boolean }) {
  const parts = useFieldArray({ control: form.control, name: "parts", keyName: "rowId" }); const values = form.watch("parts");
  const fields = (index: number): WizardField<AssetFormValues>[] => {
    const ask = planQuestions(values[index]?.method ?? null, currency);
    return [{ type: InputTypes.TEXT, name: `parts.${index}.name`, label: "Part", required: true }, { type: InputTypes.TEXT, name: `parts.${index}.serial`, label: "Serial number" },
      { type: InputTypes.NUMBER, name: `parts.${index}.amount`, label: `Its share of the cost, in ${bill}`, min: 0, required: true },
      ...(takeOn ? [{ type: InputTypes.NUMBER, name: `parts.${index}.depreciated`, label: `Depreciated before, in ${currency}`, min: 0 } as const] : []),
      { type: InputTypes.SELECT, name: `parts.${index}.method`, label: "Depreciation", mode: "single", source: "sync", options: [...methods], required: true },
      ...(ask.life ? [{ type: InputTypes.NUMBER, name: `parts.${index}.months`, label: "Life in months", min: 1, required: true } as const] : []),
      ...(ask.rate ? [{ type: InputTypes.NUMBER, name: `parts.${index}.yearRate`, label: "Rate of a year, in %", min: 0, max: 100, required: true } as const] : []),
      ...(ask.units ? [{ type: InputTypes.NUMBER, name: `parts.${index}.units`, label: "What it can make in its life", min: 0, required: true } as const] : []),
      ...(ask.left ? [{ type: InputTypes.NUMBER, name: `parts.${index}.residual`, label: ask.leftLabel, min: 0 } as const] : [])];
  };
  return <section aria-label="Parts" className="space-y-3 rounded-lg border bg-card p-4">
    <div className="flex items-center justify-between gap-2"><div><h2 className="font-semibold">Parts with a life of their own</h2><p className="text-sm text-muted-foreground">Only major parts that wear out sooner or later than the rest. The asset itself keeps what is left of the cost.</p></div>
      <Button type="button" size="sm" variant="outline" disabled={parts.fields.length >= 20} onClick={() => parts.append(emptyPart)}><Plus />Add part</Button></div>
    {parts.fields.map((part, index) => <div key={part.rowId} role="group" aria-label={`Part ${index + 1}`} className="flex items-start gap-2 border-t pt-3"><FormWizard form={form} fields={fields(index)} className="min-w-0 flex-1 md:grid-cols-4" />
      <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove part ${index + 1}`} onClick={() => parts.remove(index)}><Trash2 /></Button></div>)}
  </section>;
}
