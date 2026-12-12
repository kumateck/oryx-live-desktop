import { z } from "zod";
import { dayToServer } from "@/modules/holidays/holidays";
import type { RosterCrewsBody } from "@/shared/shifts/crew-api";

const option = z.object({ value: z.string().min(1), label: z.string() });
const chosen = (message: string) => option.nullable().refine((value): boolean => Boolean(value), message);
export const crewRosterSchema = z.object({
  pattern: chosen("Choose the pattern"), category: chosen("Choose the shift category"),
  start: z.date().nullable().refine((value): boolean => value instanceof Date, "Choose the first day of the pattern"),
  crews: z.array(z.object({ id: z.string(), day: z.number().int().min(1) })).min(1, "Choose at least one crew"), replace: z.boolean(),
});
export type CrewRosterValues = z.infer<typeof crewRosterSchema>;

export function crewRosterBody(values: CrewRosterValues): RosterCrewsBody | null {
  if (!values.pattern || !values.category || !values.start) return null;
  return { shiftPatternId: values.pattern.value, shiftCategoryId: values.category.value, patternStartDate: dayToServer(values.start),
    crews: values.crews.map((crew) => ({ shiftCrewId: crew.id, startsOnDay: crew.day })), replaceExisting: values.replace };
}
