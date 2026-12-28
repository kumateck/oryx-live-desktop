import { z } from "zod";

export const text = z.string().nullish().transform((value) => value?.trim() || null);
export const amount = z.number().nullish().transform((value) => value ?? null);

const choice = z.object({ id: z.string(), name: text.transform((value) => value ?? "Unnamed") });
/** What every production report starts with: the days, the department and product shown, and what can be chosen. */
export const productionReportSchema = z.object({
  generatedAt: z.string(), from: z.string(), to: z.string(), departmentId: text, departmentName: text, ownDepartmentOnly: z.boolean(), productId: text, productName: text,
  departments: z.array(choice), products: z.array(choice),
});
export type ProductionReportData = z.output<typeof productionReportSchema>;

export const batchSchema = z.object({ batchId: z.string(), batchNumber: text, productId: z.string(), productCode: text, productName: text, departmentName: text, halfBatch: z.boolean() });
export type ProductionBatch = z.output<typeof batchSchema>;
/** One product in one packing style. */
export const styleSchema = z.object({ productId: z.string(), productCode: text, productName: text, packingStyleId: text, packingStyle: text, unit: text });
