import { z } from "zod";
import { amount, batchSchema, productionReportSchema, styleSchema, text } from "./production-report";

/** The numbers are the server's. */
export const yieldBulk = { weighed: 0, notWeighed: 1, notRecorded: 2 } as const;
export const yieldReviewNames = ["None", "Waiting for QA", "Accepted by QA", "Refused by QA"] as const;

const product = styleSchema.extend({
  batches: z.number(), compared: z.number(), expected: amount, packed: amount, difference: amount, yieldPercent: amount, lowestPercent: amount, highestPercent: amount, split: z.number(),
  beforePacking: amount, inPacking: amount, outsideLimit: z.number(), rejected: z.number(), rejectedPacked: z.number(),
});
export type YieldProduct = z.output<typeof product>;
const row = batchSchema.extend({
  packingStyle: text, unit: text, packedAt: z.string(), expected: amount, bulk: z.number().int().min(0).max(2), bulkUnits: amount, packed: amount, qualitySamples: z.number(), retainedSamples: z.number(),
  stabilitySamples: z.number(), afterSamples: amount, loose: amount, countsDisagree: z.boolean(), beforePacking: amount, inPacking: amount, difference: amount, yieldPercent: amount, packingPercent: amount,
  outsideLimit: z.boolean(), reason: text, review: z.number().int().min(0).max(3), reviewComment: text, rejected: z.boolean(),
});
export type YieldRow = z.output<typeof row>;

export const batchYieldSchema = productionReportSchema.extend({
  limit: z.number(), byProduct: z.array(product), rows: z.array(row),
  totals: z.object({ batches: z.number(), compared: z.number(), medianYieldPercent: amount, medianPackingPercent: amount, outsideLimit: z.number(), rejected: z.number(), notSplit: z.number(), countsDisagree: z.number() }),
  months: z.array(z.object({ month: z.string(), batches: z.number(), compared: z.number(), medianYieldPercent: amount, outsideLimit: z.number() })),
});
export type BatchYieldData = z.output<typeof batchYieldSchema>;
