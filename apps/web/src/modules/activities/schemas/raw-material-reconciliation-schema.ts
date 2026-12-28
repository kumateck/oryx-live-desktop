import { z } from "zod";

const option = z.object({ value: z.string().min(1), label: z.string() });
const line = z.object({
  materialId: z.string().min(1),
  containers: z.number().int("Enter a whole number of containers").min(1, "Enter how many containers were received").nullish(),
  weight: option.nullish(), label: option.nullish(), documentation: option.nullish(),
  remarks: z.string().trim().max(1000, "Keep the remarks under 1000 characters").nullish(),
});
const untouched = (values: z.output<typeof line>) => !values.containers && !values.weight && !values.label && !values.documentation && !values.remarks;

/** The BMR's "Reconciliation of Material" for the materials received together. One left blank is reconciled later. */
export const reconciliationFormSchema = z.object({
  transferTo: z.object({ value: z.string().min(1), label: z.string() }, { message: "Choose the stage that receives the materials" }),
  materials: z.array(line),
}).superRefine((values, context) => {
  if (values.materials.every(untouched)) context.addIssue({ code: "custom", path: ["materials"], message: "Fill in at least one raw material" });
  values.materials.forEach((item, index) => {
    if (untouched(item)) return;
    const issue = (field: string, message: string) => context.addIssue({ code: "custom", path: ["materials", index, field], message });
    if (!item.containers) issue("containers", "Enter how many containers were received");
    if (!item.weight) issue("weight", "Answer the weight check");
    if (!item.label) issue("label", "Answer the label check");
    if (!item.documentation) issue("documentation", "Answer the documentation check");
    if ([item.weight, item.label, item.documentation].some((answer) => answer?.value === "no") && !item.remarks) issue("remarks", "Explain what was wrong with the check that failed");
  });
});
export type ReconciliationFormInput = z.input<typeof reconciliationFormSchema>;
export type ReconciliationFormValues = z.output<typeof reconciliationFormSchema>;
