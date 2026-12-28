import { z } from "zod";
import { amount, productionReportSchema, text } from "./production-report";

const figures = z.object({
  materialId: z.string(), materialCode: text, materialName: text, unit: text, received: z.number(), extra: z.number(), total: z.number(), used: z.number(), rejected: z.number(), sampled: z.number(), returned: z.number(),
  notAccounted: z.number(), usedPercent: amount, rejectedPercent: amount,
});
const material = figures.extend({ batches: z.number(), overLimit: z.number() });
export type PackagingMaterialUse = z.output<typeof material>;
const row = figures.extend({
  batchId: z.string(), batchNumber: text, productCode: text, productName: text, departmentName: text, packedAt: z.string(), overLimit: z.boolean(), reason: text, required: amount, issueReason: text, storeIssued: amount, storeDifference: amount,
  returnNote: amount, notReturned: amount,
});
export type PackagingUseRow = z.output<typeof row>;

export const packagingUseSchema = productionReportSchema.extend({
  limit: z.number(), byMaterial: z.array(material), rows: z.array(row),
  totals: z.object({ batches: z.number(), batchesWithoutMaterials: z.number(), lines: z.number(), overLimit: z.number(), notAccounted: z.number(), differsFromStore: z.number(), notReturned: z.number() }),
});
export type PackagingUseData = z.output<typeof packagingUseSchema>;
