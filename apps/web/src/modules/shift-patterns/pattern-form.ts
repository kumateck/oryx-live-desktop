import { z } from "zod";
import type { ShiftPattern } from "@/shared/shifts/crew-api";
import { dayOff, longestCycle, patternRuns } from "@/shared/shifts/pattern";

const option = z.object({ value: z.string().min(1), label: z.string() });
const run = z.object({ shift: option.nullable().refine((value): boolean => Boolean(value), "Choose a shift or a day off"),
  days: z.number({ error: "Enter the number of days" }).int("Enter whole days").min(1, "At least 1 day").max(longestCycle, `At most ${longestCycle} days`) });
export const patternFormSchema = z.object({ name: z.string().trim().min(1, "Enter the pattern name").max(100, "Keep the name under 100 characters"), runs: z.array(run) })
  .superRefine(({ runs }, context) => {
    if (!runs.some((item) => item.shift && item.shift.value !== dayOff)) context.addIssue({ code: "custom", path: ["runs"], message: "Add at least one shift" });
    else if (runs.reduce((sum, item) => sum + item.days, 0) > longestCycle) context.addIssue({ code: "custom", path: ["runs"], message: `A pattern is at most ${longestCycle} days long` });
  });
export type PatternFormValues = z.infer<typeof patternFormSchema>;
export const patternDefaults = (item: ShiftPattern | null): PatternFormValues => item ? { name: item.name, runs: patternRuns(item.days) }
  : { name: "", runs: [{ shift: null, days: 5 }, { shift: { value: dayOff, label: "Day off" }, days: 2 }] };
