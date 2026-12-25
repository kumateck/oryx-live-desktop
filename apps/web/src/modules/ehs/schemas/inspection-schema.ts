import { z } from "zod";
import { compliance, fileAnswer, hasOptions, isFiled, notCompliant } from "../lib/inspections";
import { choice, file, longText, option, text } from "./report-schema";

const status = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);
export const inspectionStatus = status;
const questionType = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6), z.literal(7), z.literal(8), z.literal(100)]);
const words = z.array(z.string()).nullish().transform((value) => value ?? []);
const line = { id: z.string(), number: z.string(), title: z.string(), checklistName: text, inspectorId: z.string(), inspector: text, sites: z.array(choice), dueDate: z.string(), overdue: z.boolean(), status };
export { line as inspectionLine };
export const inspectionLinesSchema = z.array(z.object(line));
export type InspectionLine = z.output<typeof inspectionLinesSchema>[number];

const question = { id: z.string(), section: text, text: z.string(), type: questionType, options: words, required: z.boolean() };
const answered = z.object({ ...question, answer: text, choices: words, comment: text, answeredBy: text, answeredAt: text, version: z.number().int(), files: z.array(file) });
export type AnsweredQuestion = z.output<typeof answered>;
export const inspectionSchema = z.object({
  ...line, notes: text, createdBy: text, createdAt: z.string(), submittedAt: text, returnReason: text, version: z.number().int(), isMine: z.boolean(), hasFollowUp: z.boolean(), questions: z.array(answered), files: z.array(file),
  missingToClose: z.array(z.string()).nullish().transform((value) => value ?? []), closureRequestedAt: text, closureRequestedBy: text, mayDecideClosure: z.boolean().nullish().transform((value) => value === true), closedAt: text, closedBy: text, statusReason: text,
});
export type Inspection = z.output<typeof inspectionSchema>;

const checklistLine = { id: z.string(), name: z.string(), active: z.boolean(), questionCount: z.number().int(), used: z.boolean(), usedFor: z.union([z.literal(0), z.literal(1), z.literal(2)]), version: z.number().int() };
export const checklistLinesSchema = z.array(z.object(checklistLine));
export type ChecklistLine = z.output<typeof checklistLinesSchema>[number];
export const checklistSchema = z.object({ ...checklistLine, description: text, questions: z.array(z.object(question)) });
export type Checklist = z.output<typeof checklistSchema>;

// What people fill in. The server checks the same, and is the one that counts.
/** Another inspector or day needs a reason; `before` is what the inspection has now, or null for a new one. */
export const inspectionFormSchema = (before: { inspectorId: string; dueDate: string } | null, dayOf: (date: Date) => string) => z.object({
  title: longText(200).min(1, "Give the inspection a title"), checklist: option.nullable(), sites: z.array(option).min(1, "Choose at least one site"), doItNow: z.boolean(), inspector: option.nullable(),
  dueDate: z.date({ error: "Choose the due date" }).nullable(), notes: longText(4000), reason: longText(1000),
}).superRefine((values, context) => {
  const ask = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
  if (!before && !values.checklist) ask("checklist", "Choose a checklist");
  if (values.doItNow) return;
  if (!values.inspector) ask("inspector", "Choose who carries it out");
  if (!values.dueDate) ask("dueDate", "Choose the due date");
  if (before && values.dueDate && values.inspector && !values.reason && (dayOf(values.dueDate) !== before.dueDate || values.inspector.value !== before.inspectorId)) ask("reason", "Say why the inspector or the due date changes");
});
export type InspectionValues = z.infer<ReturnType<typeof inspectionFormSchema>>;

/** The options are typed one on each line. */
export const optionLines = (value: string) => value.split("\n").map((item) => item.trim()).filter(Boolean);
export const checklistFormSchema = z.object({
  version: z.number().int(), name: longText(200).min(1, "Give the checklist a name"), description: longText(2000), usedFor: option.nullable().refine((value): boolean => value !== null, "Say what it is for"), active: z.boolean(),
  questions: z.array(z.object({ questionId: z.string().nullable(), section: longText(200), text: longText(1000).min(1, "Write the question"), type: option.nullable().refine((value): boolean => value !== null, "Choose how it is answered"), options: z.string(), required: z.boolean() })
    .superRefine((question, context) => {
      if (!question.type || !hasOptions(Number(question.type.value))) return;
      const options = optionLines(question.options), refuse = (message: string) => context.addIssue({ code: "custom", path: ["options"], message });
      if (options.length < 2 || options.length > 30) refuse("Give 2 to 30 options, one on each line");
      else if (options.some((item) => item.length > 200)) refuse("Keep each option to 200 characters or fewer");
      else if (new Set(options.map((item) => item.toUpperCase())).size < options.length) refuse("Two options are the same");
    })).min(1, "Add at least one question").max(200, "A checklist can have at most 200 questions"),
});
export type ChecklistValues = z.infer<typeof checklistFormSchema>;

/** One answer while it is filled in. Only the part that belongs to the type of the question is used. */
export const answersFormSchema = z.object({
  version: z.number().int(), answers: z.array(z.object({
    /** The version of the question that was read. Only audits use it. */
    version: z.number().int(), text: longText(4000), day: z.date({ error: "Enter a day" }).nullable(), choice: z.string(), option: option.nullable(), ticks: z.array(option), comment: longText(2000) })),
});
export type AnswersValues = z.infer<typeof answersFormSchema>;

/** Why a question keeps the inspection from being submitted, or null. */
export function problemOf(question: AnsweredQuestion, sent: { answer: string | null; choices: string[]; comment: string | null }): string | null {
  const given = isFiled(question.type) ? question.files.length > 0 : sent.answer !== null || sent.choices.length > 0;
  if (question.required && !given) return question.type === fileAnswer ? "Add a file" : isFiled(question.type) ? "Sign here" : "This must be answered";
  return question.type === compliance && sent.answer === notCompliant && !sent.comment ? "Say in the comment what is not compliant" : null;
}
