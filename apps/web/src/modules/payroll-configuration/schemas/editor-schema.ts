import { z } from "zod";
import type { ConfigRecord, ConfigCommand, ConfigKind, TaxSchedule } from "./contracts";
const nonnegative = z.number().finite().nonnegative();
const percent = nonnegative.max(100);
const level = z.object({ value: z.enum(["0", "1", "2"]), label: z.string() }).nullable();
export const gradeEditorSchema = z
  .object({ name: z.string().trim().min(1), minSalary: nonnegative, maxSalary: nonnegative, level })
  .refine((v) => v.maxSalary >= v.minSalary, { path: ["maxSalary"], message: "Maximum salary must be at least the minimum." });
export const bandEditorSchema = z
  .object({
    from: z.date().nullable(),
    bands: z.array(z.object({ upTo: z.union([nonnegative, z.nan().transform(() => null), z.null()]), rate: percent })).min(1).max(20),
  })
  .superRefine((v, context) => {
    if (!v.from) context.addIssue({ code: "custom", path: ["from"], message: "Choose the date these bands start." });
    v.bands.slice(0, -1).forEach((band, index) => {
      const previous = index === 0 ? 0 : (v.bands[index - 1]?.upTo ?? 0);
      if (band.upTo === null || band.upTo <= previous)
        context.addIssue({ code: "custom", path: ["bands", index, "upTo"], message: `Enter a yearly income above ${previous.toLocaleString()}.` });
    });
  });
export const pensionEditorSchema = z
  .object({ employeeRate: percent, employerRate: percent, tier2Rate: percent, ceiling: nonnegative, from: z.date().nullable(), to: z.date().nullable() })
  .superRefine((v, context) => {
    if (!v.from) context.addIssue({ code: "custom", path: ["from"], message: "Choose an effective date." });
    if (v.from && v.to && v.to <= v.from) context.addIssue({ code: "custom", path: ["to"], message: "End date must follow the start." });
  });
const times = nonnegative.max(10, "Enter a multiple of hourly pay, such as 1.5 for time and a half.");
export const overtimeEditorSchema = z
  .object({
    from: z.date().nullable(),
    monthlyHours: z.number().finite().positive().max(744),
    workingDayRate: times,
    restDayRate: times,
    holidayRate: times,
    juniorStaff: z.boolean(),
    seniorStaff: z.boolean(),
    seniorManagement: z.boolean(),
  })
  .superRefine((v, context) => {
    if (!v.from) context.addIssue({ code: "custom", path: ["from"], message: "Choose an effective date." });
    if (!v.juniorStaff && !v.seniorStaff && !v.seniorManagement)
      context.addIssue({ code: "custom", path: ["juniorStaff"], message: "Choose at least one staff grade that is paid overtime." });
  });
export type OvertimeValues = z.infer<typeof overtimeEditorSchema>;
export type GradeValues = z.infer<typeof gradeEditorSchema>;
export type BandValues = z.infer<typeof bandEditorSchema>;
export type PensionValues = z.infer<typeof pensionEditorSchema>;
const day = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T00:00:00Z`;
export function gradeCommand(values: GradeValues, original: ConfigRecord | null): ConfigCommand {
  return {
    kind: "grade",
    ...(original?.kind === "grade" ? { id: original.row.id } : {}),
    body: {
      name: values.name,
      minSalary: values.minSalary,
      maxSalary: values.maxSalary,
      level: values.level?.value === "0" ? 0 : values.level?.value === "1" ? 1 : values.level?.value === "2" ? 2 : null,
    },
  };
}
/** GRA usually changes a few limits, so a new set starts from the one in force. */
export const bandDefaults = (current: TaxSchedule | undefined): BandValues => ({ from: null, bands: current ? current.bands.map((band) => ({ ...band })) : [{ upTo: null, rate: Number.NaN }] });
export function bandCommand(values: BandValues): ConfigCommand | null {
  const last = values.bands.length - 1;
  return values.from
    ? { kind: "band", body: { effectiveFrom: day(values.from), bands: values.bands.map((band, index) => ({ upTo: index === last ? null : band.upTo, rate: band.rate })) } }
    : null;
}
export function pensionCommand(values: PensionValues): ConfigCommand | null {
  return values.from
    ? {
        kind: "pension",
        body: {
          employeeRate: values.employeeRate,
          employerRate: values.employerRate,
          tier2Rate: values.tier2Rate,
          insurableEarningsCeiling: values.ceiling,
          effectiveFrom: day(values.from),
          effectiveTo: values.to ? day(values.to) : null,
        },
      }
    : null;
}
export function overtimeCommand({ from, ...rates }: OvertimeValues): ConfigCommand | null {
  return from ? { kind: "overtime", body: { ...rates, effectiveFrom: day(from) } } : null;
}
export const configLabels: Record<ConfigKind, string> = { grade: "Pay grades", band: "PAYE tax bands", pension: "SSNIT rates", overtime: "Overtime rates" };
