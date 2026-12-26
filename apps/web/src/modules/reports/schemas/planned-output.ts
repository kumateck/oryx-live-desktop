import { z } from "zod";
import { amount, batchSchema, productionReportSchema, styleSchema, text } from "./production-report";

/** The numbers are the server's. */
export const plannedState = { onTime: 0, late: 1, overdue: 2, notDue: 3, cancelled: 4 } as const;

const product = styleSchema.extend({
  batches: z.number(), packed: z.number(), overdue: z.number(), notDue: z.number(), cancelled: z.number(), notCounted: z.number(), planned: amount, made: amount, missingOverdue: amount, stillToCome: amount,
  missingCancelled: amount, belowPlan: amount, outputPercent: amount,
});
export type PlannedProduct = z.output<typeof product>;
const row = batchSchema.extend({
  scheduleCode: text, packingStyle: text, unit: text, plannedStart: z.string(), plannedEnd: z.string(), startedAt: text, packedAt: text, state: z.number().int().min(0).max(4), daysLate: amount, planned: amount, made: amount, cancelReason: text,
});
export type PlannedRow = z.output<typeof row>;

export const plannedOutputSchema = productionReportSchema.extend({
  asOf: z.string(), byProduct: z.array(product), rows: z.array(row),
  totals: z.object({
    batches: z.number(), packedOnTime: z.number(), packedLate: z.number(), overdue: z.number(), overdueNotStarted: z.number(), notDue: z.number(), cancelled: z.number(), onTimePercent: amount, medianDaysLate: amount, noPlannedQuantity: z.number(),
  }),
});
export type PlannedOutputData = z.output<typeof plannedOutputSchema>;
