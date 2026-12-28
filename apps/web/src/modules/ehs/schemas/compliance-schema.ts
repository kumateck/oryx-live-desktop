import { z } from "zod";
import { regulationMet } from "../lib/compliance";
import { choice, file, longText, option, peopleSchema, text } from "./report-schema";

const one = choice.nullish().transform((value) => value ?? null), flag = z.boolean().nullish().transform((value) => value === true);
const typeChoices = z.array(choice.extend({ active: z.boolean() })), shared = { id: z.string(), sites: z.array(choice), responsibleId: z.string(), responsible: text, ended: z.boolean() };
const regulationLine = {
  ...shared, reference: z.string(), title: z.string(), types: z.array(choice), governingBody: one, status: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]), lastChecked: text, nextCheck: text, checkDue: z.boolean(),
};
export const regulationLinesSchema = z.array(z.object(regulationLine));
export type RegulationLine = z.output<typeof regulationLinesSchema>[number];
const check = z.object({ id: z.string(), day: z.string(), result: z.union([z.literal(0), z.literal(1), z.literal(2)]), comment: text, nextCheck: z.string(), by: text, at: z.string(), mayAddFiles: flag, files: z.array(file) });
export type RegulationCheck = z.output<typeof check>;
export const regulationSchema = z.object({
  ...regulationLine, requirements: text, notes: text, endedAt: text, expiredLicences: z.array(z.string()), used: z.boolean(), version: z.number().int(), assessments: z.array(check), files: z.array(file),
});
export type Regulation = z.output<typeof regulationSchema>;
export const regulationOptionsSchema = z.object({ sites: z.array(choice), types: typeChoices, governingBodies: typeChoices, people: peopleSchema });

const licenceLine = {
  ...shared, name: z.string(), regulation: one, issuedBy: one, status: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]), documentNumber: text, startsOn: text, endsOn: text, renewalAppliedOn: text,
};
export const licenceLinesSchema = z.array(z.object(licenceLine));
export type LicenceLine = z.output<typeof licenceLinesSchema>[number];
const term = z.object({
  id: z.string(), documentNumber: z.string(), firstDay: z.string(), lastDay: text, current: z.boolean(), gapDaysBefore: z.number().int(), recordedBy: text, recordedAt: z.string(), withdrawnAt: text, withdrawnBy: text, withdrawReason: text, files: z.array(file),
});
export type LicenceTerm = z.output<typeof term>;
export const licenceSchema = z.object({ ...licenceLine, notes: text, renewalNote: text, endedAt: text, used: z.boolean(), version: z.number().int(), terms: z.array(term) });
export type Licence = z.output<typeof licenceSchema>;
export const licenceOptionsSchema = z.object({ sites: z.array(choice), governingBodies: typeChoices, regulations: z.array(choice), people: peopleSchema });

// What people fill in. The server checks the same, and is the one that counts.
const day = (message: string) => z.date({ error: message }).nullable().refine((value): boolean => value !== null, message);
const person = option.nullable().refine((value): boolean => value !== null, "Choose who looks after it"), files = z.array(z.instanceof(File));
export const regulationFormSchema = z.object({
  title: longText(200).min(1, "Give the regulation a title"), reference: longText(100).min(1, "Enter the reference"), types: z.array(option).min(1, "Choose at least one type"), governingBody: option.nullable(),
  requirements: longText(4000), sites: z.array(option), responsible: person, notes: longText(4000),
});
export type RegulationValues = z.infer<typeof regulationFormSchema>;
export const licenceFormSchema = z.object({ name: longText(200).min(1, "Give the licence a name"), regulation: option.nullable(), issuedBy: option.nullable(), sites: z.array(option), responsible: person, notes: longText(4000) });
export type LicenceValues = z.infer<typeof licenceFormSchema>;

/** `last` is the day of the check before it, and `now` is today. */
export const checkFormSchema = (last: Date | null, now: Date) => z.object({
  day: day("Choose the day of the check"), result: option.nullable().refine((value): boolean => value !== null, "Say whether the company meets it"), comment: longText(4000), nextCheck: day("Choose the day of the next check"), files,
}).superRefine((values, context) => {
  const ask = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
  if (values.day && values.day > now) ask("day", "Choose today or an earlier day");
  else if (values.day && last && values.day < last) ask("day", "A new check cannot be older than the last one");
  if (values.day && values.nextCheck && values.nextCheck <= values.day) ask("nextCheck", "Choose a day after the check");
  if (values.result && Number(values.result.value) !== regulationMet && !values.comment) ask("comment", "Say what is missing");
});
export type CheckValues = z.infer<ReturnType<typeof checkFormSchema>>;
export const termFormSchema = z.object({ documentNumber: longText(100).min(1, "Enter the number of the document"), firstDay: day("Choose the first day"), lastDay: z.date().nullable(), files }).superRefine((values, context) => {
  if (values.firstDay && values.lastDay && values.lastDay < values.firstDay) context.addIssue({ code: "custom", path: ["lastDay"], message: "The last day cannot be before the first" });
});
export type TermValues = z.infer<typeof termFormSchema>;
export const renewalFormSchema = (now: Date) => z.object({ day: day("Choose the day").refine((value) => !value || value <= now, "Choose today or an earlier day"), note: longText(1000) });
export type RenewalValues = z.infer<ReturnType<typeof renewalFormSchema>>;
