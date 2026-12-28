import { z } from "zod";
import { internalAudit, outsidersOf } from "../lib/audits";
import { inspectionLine, inspectionSchema } from "./inspection-schema";
import { choice, longText, option, text } from "./report-schema";

const own = { type: z.union([z.literal(0), z.literal(1), z.literal(2)]), plannedFrom: z.string(), isLead: z.boolean() };
export const auditLinesSchema = z.array(z.object({ ...inspectionLine, ...own }));
export type AuditLine = z.output<typeof auditLinesSchema>[number];
/** An audit is an inspection with more: `inspector` is the lead auditor and `isMine` is also true for the team. */
export const auditSchema = inspectionSchema.extend({
  ...own, scope: text, standard: text, closingNotes: text, team: z.array(choice), outsiders: z.array(z.object({ name: z.string(), organisation: text })), notResponsible: z.array(z.string()),
});
export type Audit = z.output<typeof auditSchema>;

/** What an audit has when it is changed. Another lead or other days need a reason. */
export interface AuditBefore { version: number; inspectorId: string; plannedFrom: string; dueDate: string; hasChecklist: boolean }
interface Moving { lead: { value: string } | null; plannedFrom: Date | null; dueDate: Date | null }
export const isMoved = (before: AuditBefore | null, { lead, plannedFrom, dueDate }: Moving, dayOf: (date: Date) => string) => before !== null
  && (lead?.value !== before.inspectorId || (plannedFrom !== null && dayOf(plannedFrom) !== before.plannedFrom) || (dueDate !== null && dayOf(dueDate) !== before.dueDate));

// What people fill in. The server checks the same, and is the one that counts.
export const auditFormSchema = (before: AuditBefore | null, dayOf: (date: Date) => string) => z.object({
  title: longText(200).min(1, "Give the audit a title"), type: option.nullable().refine((value): boolean => value !== null, "Say who audits"), standard: longText(500), scope: longText(2000).min(1, "Say what is audited"),
  checklist: option.nullable(), sites: z.array(option).min(1, "Choose at least one site"), lead: option.nullable().refine((value): boolean => value !== null, "Choose the lead auditor"), team: z.array(option).max(50, "Choose at most 50 people"),
  plannedFrom: z.date({ error: "Choose the first day" }).nullable().refine((value): boolean => value !== null, "Choose the first day"), dueDate: z.date({ error: "Choose the last day" }).nullable().refine((value): boolean => value !== null, "Choose the last day"),
  outsiders: z.string(), notes: longText(4000), reason: longText(1000),
}).superRefine((values, context) => {
  const ask = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
  const internal = Number(values.type?.value) === internalAudit && values.type !== null;
  if (internal && !(before ? before.hasChecklist : values.checklist)) ask(before ? "type" : "checklist", before ? "An internal audit needs a checklist, and this audit was made without one" : "An internal audit needs a checklist");
  if (values.plannedFrom && values.dueDate && dayOf(values.plannedFrom) > dayOf(values.dueDate)) ask("dueDate", "The last day cannot be before the first");
  if (isMoved(before, values, dayOf) && !values.reason) ask("reason", "Say why the lead auditor or the days change");
  const outsiders = outsidersOf(values.outsiders);
  if (outsiders.length > 50) ask("outsiders", "Name at most 50 people");
  else if (outsiders.some((item) => !item.name)) ask("outsiders", "Start each line with the name of the person");
  else if (outsiders.some((item) => item.name.length > 200 || (item.organisation?.length ?? 0) > 200)) ask("outsiders", "Keep each name and organisation to 200 characters or fewer");
});
export type AuditValues = z.infer<ReturnType<typeof auditFormSchema>>;
