import { z } from "zod";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { momentOf, observation, type ReportKind } from "../lib/reports";

export const text = z.string().nullish().transform((value) => value?.trim() || null);
export const choice = z.object({ id: z.string(), name: z.string().nullish().transform((value) => value?.trim() || "Unnamed") });
const typeChoice = choice.extend({ active: z.boolean() });
export const status = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
export const kind = z.union([z.literal(0), z.literal(1)]);
export type Choice = z.output<typeof choice>;
export type TypeChoice = z.output<typeof typeChoice>;

export const optionsSchema = z.object({
  sites: z.array(choice), departments: z.array(choice), incidentTypes: z.array(typeChoice), observationTypes: z.array(typeChoice), severities: z.array(typeChoice), injuryTypes: z.array(typeChoice),
  findingTypes: z.array(typeChoice), causeTypes: z.array(typeChoice), effectTypes: z.array(typeChoice),
});
export type EhsOptions = z.output<typeof optionsSchema>;
export const peopleSchema = z.array(choice.extend({ department: text }));
export type Colleague = z.output<typeof peopleSchema>[number];

export const linesSchema = z.array(z.object({
  id: z.string(), kind, number: z.string(), title: z.string(), happenedAt: z.string(), reportedAt: z.string(), reportedBy: text, site: text,
  types: z.array(z.string()).nullish().transform((value) => value ?? []), severity: text, somebodyHurt: z.boolean(), stillDangerous: z.boolean(), status,
}));
export type ReportLine = z.output<typeof linesSchema>[number];

export const file = z.object({ id: z.string(), name: z.string(), contentType: text, size: z.number(), showsInjury: z.boolean(), addedBy: text, addedAt: z.string() });
export type ReportFile = z.output<typeof file>;
const person = z.object({
  id: z.string(), role: z.union([z.literal(0), z.literal(1)]), employeeId: text, name: z.string().nullish().transform((value) => value?.trim() || "Unnamed"), company: text, fatal: z.boolean(), injuries: z.array(choice),
  contractor: z.boolean().nullish().transform((value) => value === true), outcome: z.number().int().min(0).max(4).nullish().transform((value) => value ?? 0),
  daysAway: z.number().int().nullish().transform((value) => value ?? 0), daysRestricted: z.number().int().nullish().transform((value) => value ?? 0),
});
export type ReportPerson = z.output<typeof person>;

const shared = {
  id: z.string(), kind, number: z.string(), title: z.string(), details: text, happenedAt: z.string(), site: choice.nullish().transform((value) => value ?? null), exactPlace: text,
  reportedAt: z.string(), reportedFor: text, somebodyHurt: z.boolean(), stillDangerous: z.boolean(), status, version: z.number().int(), files: z.array(file),
};
export const reportSchema = z.object({
  ...shared, department: choice.nullish().transform((value) => value ?? null), reportedBy: text, types: z.array(choice), severity: choice.nullish().transform((value) => value ?? null),
  workRelated: z.union([z.literal(0), z.literal(1), z.literal(2)]), rootCause: text, notes: text, involvedCount: z.number().int(), people: z.array(person), injuryDetailsHidden: z.boolean(),
  missingToClose: z.array(z.string()).nullish().transform((value) => value ?? []), closureRequestedAt: text, closureRequestedBy: text, mayDecideClosure: z.boolean().nullish().transform((value) => value === true), closedAt: text, closedBy: text, statusReason: text,
});
export type Report = z.output<typeof reportSchema>;
export const ownReportSchema = z.object({ ...shared, reportedForId: text });
export type OwnReport = z.output<typeof ownReportSchema>;

export const historySchema = z.array(z.object({ id: z.string(), change: z.string(), part: text, oldValue: text, newValue: text, reason: text, by: text, at: z.string() }));
export type HistoryLine = z.output<typeof historySchema>[number];

// What people fill in. The server checks the same, and is the one that counts.
export const option = z.custom<SelectOption>((value) => typeof value === "object" && value !== null && "value" in value);
export const longText = (most: number) => z.string().trim().max(most, `Keep it to ${most} characters or fewer`);
const yesNo = (question: string) => z.enum(["", "yes", "no"]).refine((value): boolean => value !== "", question);
const basics = {
  title: longText(200).min(1, "Say in a few words what happened"), details: longText(4000).min(1, "Describe what happened"),
  day: z.date({ error: "Choose the day" }).nullable().refine((value): boolean => value !== null, "Choose the day"), time: z.string().nullable().refine((value) => Boolean(value), "Enter the time"),
  site: option.nullable().refine((value): boolean => value !== null, "Choose the site"), exactPlace: longText(300),
  somebodyHurt: yesNo("Say whether anybody was hurt"), stillDangerous: yesNo("Say whether it is still dangerous"),
};
interface Checked { day: Date | null; time: string | null; somebodyHurt: "" | "yes" | "no" }
const together = (reportKind: ReportKind) => (values: Checked, context: z.RefinementCtx) => {
  if (values.day && values.time && momentOf(values.day, values.time) > new Date()) context.addIssue({ code: "custom", path: ["time"], message: "This is in the future" });
  if (reportKind === observation && values.somebodyHurt === "yes") context.addIssue({ code: "custom", path: ["somebodyHurt"], message: "Somebody was hurt, so this must be an incident" });
};
export const shortReportSchema = (reportKind: ReportKind) => z.object({
  ...basics, forSomebodyElse: z.boolean(), reportedFor: option.nullable(), reportedForName: longText(200), files: z.array(z.instanceof(File)), filesShowInjury: z.boolean(),
}).superRefine((values, context) => {
  together(reportKind)(values, context);
  if (values.forSomebodyElse && !values.reportedFor && !values.reportedForName) context.addIssue({ code: "custom", path: ["reportedFor"], message: "Choose your colleague, or type the name below" });
});
export type ShortReportValues = z.input<ReturnType<typeof shortReportSchema>>;

export const fullReportSchema = (reportKind: ReportKind) => z.object({
  ...basics, department: option.nullable(), types: z.array(option), severity: option.nullable(), workRelated: z.string(), rootCause: longText(4000), notes: longText(4000),
}).superRefine((values, context) => { together(reportKind)(values, context); });
export type FullReportValues = z.input<ReturnType<typeof fullReportSchema>>;

const lostDays = z.number({ error: "Enter whole days, 0 to 3650" }).int("Enter whole days, 0 to 3650").min(0, "Enter whole days, 0 to 3650").max(3650, "Enter whole days, 0 to 3650");
export const personSchema = z.object({
  from: z.enum(["staff", "outside"]), employee: option.nullable(), name: longText(200), company: longText(200), role: z.string(), injuries: z.array(option), fatal: z.boolean(),
  contractor: z.boolean(), outcome: z.string(), daysAway: lostDays, daysRestricted: lostDays,
}).superRefine((values, context) => {
  if (values.from === "staff" && !values.employee) context.addIssue({ code: "custom", path: ["employee"], message: "Choose a colleague" });
  if (values.from === "outside" && !values.name) context.addIssue({ code: "custom", path: ["name"], message: "Enter the name" });
});
export type PersonValues = z.infer<typeof personSchema>;

export const filesSchema = z.object({ files: z.array(z.instanceof(File)).min(1, "Choose at least one file"), showsInjury: z.boolean() });
export type FilesValues = z.infer<typeof filesSchema>;
