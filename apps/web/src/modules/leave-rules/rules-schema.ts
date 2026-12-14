import { z } from "zod";
import { LeaveGrant, type LeaveRules } from "@/shared/leave/leave-balance-api";

/** The fewest working days a year the Labour Act allows. The server refuses less as well. */
export const legalMinimum = 15;
export const gradeNames = ["Junior staff", "Senior staff", "Senior management"] as const;
export const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((label, index) => ({ value: String(index + 1), label }));
export const grantOptions = [
  { value: String(LeaveGrant.FullYear), label: "All of the year's days on the first day of the leave year" },
  { value: String(LeaveGrant.MonthlyShare), label: "A twelfth at the start of each month" },
];

const blankOr = (least: number, most: number, message: string) =>
  z.number().or(z.nan()).refine((value) => Number.isNaN(value) || (Number.isInteger(value) && value >= least && value <= most), message);
const carryDays = blankOr(0, 366, "Enter whole days, 0 or more, or leave it empty");
const carryMonths = blankOr(1, 12, "Enter 1 to 12 months, or leave it empty");
export const rulesFormSchema = z.object({
  grant: z.string().nullable().refine((value): boolean => grantOptions.some((item) => item.value === value), "Choose when days are given"),
  yearStart: z.object({ value: z.string(), label: z.string() }).nullable().refine((value): boolean => Boolean(value), "Choose the month"),
  minimumDays: z.number({ error: "Enter the fewest days a year" }).int("Enter whole days").min(legalMinimum, `The law gives at least ${legalMinimum} days a year`).max(366, "Enter up to 366 days"),
  carryOverDays: carryDays,
  carryOverMonths: carryMonths,
  grades: z.array(z.object({ own: z.boolean(), daysPerYear: blankOr(legalMinimum, 366, `Enter at least ${legalMinimum} days, or leave it empty`), carryOverDays: carryDays, carryOverMonths: carryMonths })),
});
export type RulesValues = z.infer<typeof rulesFormSchema>;

const shown = (value: number | null | undefined): number => value ?? Number.NaN;
const sent = (value: number): number | null => Number.isNaN(value) ? null : value;

export const rulesValues = (rules: LeaveRules): RulesValues => ({
  grant: String(rules.grant), yearStart: months[rules.yearStartMonth - 1] ?? null, minimumDays: rules.minimumDays,
  carryOverDays: shown(rules.carryOverDays), carryOverMonths: shown(rules.carryOverMonths),
  grades: gradeNames.map((_, level) => {
    const grade = rules.grades.find((row) => row.level === level);
    // A grade that gets its own rules starts from the company's, so switching it on changes nothing by itself.
    return { own: Boolean(grade), daysPerYear: shown(grade?.daysPerYear), carryOverDays: shown((grade ?? rules).carryOverDays), carryOverMonths: shown((grade ?? rules).carryOverMonths) };
  }),
});

export const rulesPayload = (values: RulesValues, current: LeaveRules): LeaveRules => ({
  ...current, grant: values.grant === String(LeaveGrant.MonthlyShare) ? LeaveGrant.MonthlyShare : LeaveGrant.FullYear, yearStartMonth: Number(values.yearStart?.value ?? current.yearStartMonth),
  minimumDays: values.minimumDays, carryOverDays: sent(values.carryOverDays), carryOverMonths: sent(values.carryOverMonths),
  grades: values.grades.flatMap((grade, level) => grade.own ? [{ level, daysPerYear: sent(grade.daysPerYear), carryOverDays: sent(grade.carryOverDays), carryOverMonths: sent(grade.carryOverMonths) }] : []),
});
