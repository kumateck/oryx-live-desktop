import { z } from "zod";
import { mostHoursPerPerson } from "../lib/hours";
import { longText, option } from "./report-schema";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const line = z.object({ year: z.number().int(), month: z.number().int(), siteId: z.string(), site: z.string().nullish().transform((value) => value?.trim() || "Unnamed site"), workers: z.union([z.literal(0), z.literal(1)]), hours: z.number(), people: z.number().int(), note: text, version: z.number().int() });
export type HoursLine = z.output<typeof line>;
export const hoursYearSchema = z.object({ year: z.number().int(), hours: z.array(line), sites: z.array(z.object({ id: z.string(), name: z.string().nullish().transform((value) => value?.trim() || "Unnamed site") })) });
export type HoursYear = z.output<typeof hoursYearSchema>;
export const clockedSchema = z.object({ hours: z.number(), people: z.number().int(), daysWithMissingPunch: z.number().int(), daysNotUploaded: z.number().int() });

const people = "Enter how many people worked, 0 or more", hours = "Enter the hours of all these people together";
/** The server checks the same, and is the one that counts. */
export const hoursFormSchema = z.object({
  month: z.string().nullable().refine((value) => Boolean(value), "Choose the month"), site: option.nullable().refine((value): boolean => value !== null, "Choose the site"),
  workers: z.string(), people: z.number({ error: people }).int(people).min(0, people).max(1_000_000, people).nullable().refine((value): boolean => value !== null, people), hours: z.number({ error: hours }).min(0, hours).nullable().refine((value): boolean => value !== null, hours), note: longText(500),
}).superRefine((values, context) => {
  if ((values.hours ?? 0) > (values.people ?? 0) * mostHoursPerPerson) context.addIssue({ code: "custom", path: ["hours"], message: `At most ${mostHoursPerPerson} hours for each person` });
});
export type HoursValues = z.input<typeof hoursFormSchema>;
