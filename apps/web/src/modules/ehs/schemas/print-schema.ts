import { z } from "zod";
import { findingsSchema } from "./action-schema";
import { auditSchema } from "./audit-schema";
import { inspectionSchema } from "./inspection-schema";
import { costsSchema } from "./cost-schema";
import { file, reportSchema, status, text } from "./report-schema";

const action = z.object({
  id: z.string(), number: z.string(), title: z.string(), description: text, findingId: text, status, responsible: text, dueDate: z.string(), overdue: z.boolean(), doneAt: text, closedAt: text, closedBy: text, files: z.array(file),
});
export type PrintedAction = z.output<typeof action>;

const every = { withInjuryDetails: z.boolean(), filesLeftOut: z.boolean(), findings: findingsSchema, actions: z.array(action) };
/** What the server sends for one sheet. Exactly one of the three records is in it. */
export const printSchema = z.union([
  z.object({ ...every, report: reportSchema, costs: costsSchema.nullish().transform((value) => value ?? null) }), z.object({ ...every, inspection: inspectionSchema }), z.object({ ...every, audit: auditSchema }),
]);
export type Printed = z.output<typeof printSchema>;

export const printChoicesSchema = z.object({ photos: z.boolean(), injuries: z.boolean(), costs: z.boolean() });
export type PrintChoices = z.infer<typeof printChoicesSchema>;
