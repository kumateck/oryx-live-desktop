import { z } from "zod";
import { kind, status, text } from "./report-schema";

const count = z.number().int();
export const overviewSchema = z.object({
  inspections: z.object({ toDo: count, overdue: count, submitted: count, awaitingClosure: count }).nullish().transform((value) => value ?? null),
  kinds: z.array(z.object({ kind, reported: count, inProgress: count, awaitingClosure: count })), openActions: count, overdueActions: count, actionsToCheck: count,
});
export const overviewLinesSchema = z.array(z.object({
  id: z.string(), kind, number: z.string(), title: z.string(), site: text, happenedAt: z.string(), status, stillDangerous: z.boolean(), openActions: count, closedActions: count, overdueActions: count,
}));
export type OverviewLine = z.output<typeof overviewLinesSchema>[number];
