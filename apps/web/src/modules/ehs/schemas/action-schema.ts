import { z } from "zod";
import { inspectionStatus } from "./inspection-schema";
import { choice, file, historySchema, kind, longText, option, text } from "./report-schema";

const status = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
const line = {
  id: z.string(), number: z.string(), title: z.string(), status, dueDate: z.string(), overdue: z.boolean(), responsibleId: z.string(), responsible: text, findingId: text,
  reportId: text, reportKind: kind.nullish().transform((value) => value ?? null), reportNumber: text, reportTitle: text, reportStatus: status.nullish().transform((value) => value ?? null), site: text,
  inspectionId: text, inspectionNumber: text, inspectionTitle: text, inspectionStatus: inspectionStatus.nullish().transform((value) => value ?? null), inspectionKind: z.union([z.literal(0), z.literal(1)]).nullish().transform((value) => value ?? null),
  regulationId: text, regulationReference: text, regulationTitle: text, licenceId: text, licenceName: text, recordEnded: z.boolean().nullish().transform((value) => value === true),
};
export const actionLinesSchema = z.array(z.object(line));
export type ActionLine = z.output<typeof actionLinesSchema>[number];

export const actionSchema = z.object({
  ...line, description: text, finding: text, givenBy: text, givenAt: z.string(), doneAt: text, closedAt: text, closedBy: text, version: z.number().int(), isMine: z.boolean(), seesRecord: z.boolean(), mayCheck: z.boolean(),
  comments: z.array(z.object({ id: z.string(), text, by: text, at: z.string(), files: z.array(file) })), files: z.array(file), history: historySchema,
});
export type Action = z.output<typeof actionSchema>;

export const findingsSchema = z.array(z.object({
  id: z.string(), title: z.string(), description: text, type: choice, sites: z.array(choice), cause: text, causeTypes: z.array(choice), effect: text, effectTypes: z.array(choice),
  criteria: text, recommendation: text, actionCount: z.number().int(), questionId: text, question: text, files: z.array(file),
}));
export type Finding = z.output<typeof findingsSchema>[number];

// What people fill in. The server checks the same, and is the one that counts.
export const findingSchema = z.object({
  title: longText(200).min(1, "Give the finding a title"), description: longText(4000).min(1, "Describe the finding"), type: option.nullable().refine((value): boolean => value !== null, "Choose the type"), sites: z.array(option), question: option.nullable(),
  cause: longText(2000), causeTypes: z.array(option), effect: longText(2000), effectTypes: z.array(option), criteria: longText(2000), recommendation: longText(2000),
});
/** What the server asks of a finding of an incident or observation. */
export const fullFindingSchema = findingSchema.superRefine((values, context) => {
  const needed = (path: "sites" | "causeTypes" | "effectTypes" | "cause" | "effect" | "criteria", message: string) => { if (values[path].length === 0) context.addIssue({ code: "custom", path: [path], message }); };
  needed("sites", "Choose at least one site"); needed("causeTypes", "Choose at least one cause type"); needed("effectTypes", "Choose at least one effect type");
  needed("cause", "Describe the cause"); needed("effect", "Describe the effect"); needed("criteria", "Say what it was measured against");
});
export type FindingValues = z.infer<typeof findingSchema>;

/** Another person or day needs a reason; `before` is what the action has now, or null for a new one. */
export const actionFormSchema = (before: { responsibleId: string; dueDate: string } | null, dayOf: (date: Date) => string) => z.object({
  title: longText(200).min(1, "Say what must be done"), description: longText(4000), finding: option.nullable(), responsible: option.nullable().refine((value): boolean => value !== null, "Choose who must do it"),
  dueDate: z.date({ error: "Choose the due date" }).nullable().refine((value): boolean => value !== null, "Choose the due date"), reason: longText(1000),
}).superRefine((values, context) => {
  if (before && values.dueDate && values.responsible && !values.reason && (dayOf(values.dueDate) !== before.dueDate || values.responsible.value !== before.responsibleId))
    context.addIssue({ code: "custom", path: ["reason"], message: "Say why the person or the due date changes" });
});
export type ActionValues = z.infer<ReturnType<typeof actionFormSchema>>;

const attached = { files: z.array(z.instanceof(File)), showsInjury: z.boolean() };
export const commentSchema = z.object({ text: longText(4000).min(1, "Write a comment"), ...attached });
/** `told` says that a comment or file of this person already shows what was done. */
export const doneSchema = (told: boolean) => z.object({ text: longText(4000), ...attached }).superRefine((values, context) => {
  if (!told && !values.text) context.addIssue({ code: "custom", path: ["text"], message: values.files.length ? "Say what the files show" : "Say what you did" });
});
export type CommentValues = z.infer<typeof commentSchema>;
