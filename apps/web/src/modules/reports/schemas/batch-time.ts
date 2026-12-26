import { z } from "zod";
import { amount, batchSchema, productionReportSchema, text } from "./production-report";

/** The numbers are the server's. */
export const timeRecord = { complete: 0, noStart: 1, noEnd: 2 } as const;

const operation = z.object({
  operationId: z.string(), operation: text, steps: z.number(), split: z.number(), medianWaitingHours: amount, longestWaitingHours: amount, medianRunningHours: amount, waitingHours: z.number(), runningHours: z.number(),
  notSplitHours: z.number(), shareOfWaitingPercent: amount,
});
export type TimeOperation = z.output<typeof operation>;
const step = z.object({ order: z.number(), operation: text, startedAt: text, completedAt: text, record: z.number().int().min(0).max(2), waitingHours: amount, runningHours: amount, notSplitHours: amount });
const row = batchSchema.extend({
  startedAt: z.string(), completedAt: z.string(), hours: z.number(), waitingHours: z.number(), runningHours: z.number(), notSplitHours: z.number(), longestWaitBefore: text, longestWaitHours: amount, steps: z.array(step),
});
export type TimeRow = z.output<typeof row>;
export type TimeStep = z.output<typeof step>;
const open = batchSchema.extend({ startedAt: z.string(), step: z.number(), steps: z.number(), operation: text, running: z.boolean(), since: z.string(), hoursInStep: z.number(), hoursInProduction: z.number() });
export type TimeOpen = z.output<typeof open>;

export const batchTimeSchema = productionReportSchema.extend({
  byOperation: z.array(operation), rows: z.array(row), open: z.array(open),
  totals: z.object({ batches: z.number(), medianHours: amount, waitingPercent: amount, runningPercent: amount, notSplitPercent: amount, incomplete: z.number(), open: z.number() }),
});
export type BatchTimeData = z.output<typeof batchTimeSchema>;
