import { z } from "zod";

export const choicesSchema = z.array(z.object({
  id: z.string(), name: z.string().nullish().transform((value) => value?.trim() || "Unnamed choice"), order: z.number().int(), active: z.boolean(), used: z.boolean(),
}));
export type Choice = z.output<typeof choicesSchema>[number];

/** The server checks the same, and is the one that counts. */
export const choiceSchema = (others: readonly Choice[], places: number) => {
  const place = `Enter a place from 1 to ${places}`;
  return z.object({
    name: z.string().trim().min(1, "Enter a name").max(100, "Keep the name to 100 characters or fewer")
      .refine((name) => !others.some((other) => other.name.toUpperCase() === name.toUpperCase()), "This list already has a choice with that name"),
    order: z.number({ error: place }).int(place).min(1, place).max(places, place), active: z.boolean(),
  });
};
export type ChoiceValues = z.infer<ReturnType<typeof choiceSchema>>;

const days = (from: number, to = 60) => {
  const text = `Enter whole days, ${from} to ${to}`;
  return z.number({ error: text }).int(text).min(from, text).max(to, text);
};
/** `version` is the one the form was filled from, so the server notices a change by somebody else since then. */
export const rulesSchema = z.object({
  actionsAreChecked: z.boolean(), rootCauseNeeded: z.boolean(), remindDaysBefore: days(0), repeatOverdueDays: days(1), warnLicenceDaysBefore: days(0, 365), remindCheckDaysBefore: days(0, 365), tellManagerWhenOverdue: z.boolean(), auditorsNotResponsible: z.boolean(), injuryRateHours: z.string(), version: z.number().int(),
});
export type RulesValues = z.infer<typeof rulesSchema>;
/** What the server sends. The form keeps the hours as the text of its choice. */
export const savedRulesSchema = rulesSchema.extend({ injuryRateHours: z.number().int().transform(String) });
