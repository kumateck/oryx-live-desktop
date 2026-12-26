import { z } from "zod";
import type { PayrollRules } from "./contracts";
export const partMonthOptions = [
  { value: "0", label: "Calendar days in the month" },
  { value: "1", label: "Working days in the month" },
  { value: "2", label: "Nothing: the full month is paid" },
  { value: "3", label: "The same number of days every month" },
];
const percent = z.number("Enter a percentage.").min(0).max(100);
export const rulesSchema = z.object({
  partMonth: z.object({ value: z.string(), label: z.string() }).nullable(),
  partMonthDays: z.number("Enter the days.").int("Enter whole days.").min(1).max(31),
  bonusTaxRate: percent,
  bonusLimitPercent: percent,
  overtimeTaxRate: percent,
  overtimeLimitPercent: percent,
  overtimeExcessTaxRate: percent,
  overtimeIncomeLimit: z.number("Enter an amount.").min(0),
  nonResidentTaxRate: percent,
  nonResidentBonusTaxRate: percent,
  casualTaxRate: percent,
}).superRefine((v, context) => {
  if (!v.partMonth) context.addIssue({ code: "custom", path: ["partMonth"], message: "Choose how part of a month is paid." });
});
export type RulesValues = z.infer<typeof rulesSchema>;
export const rulesDefaults = ({ partMonth, ...rates }: PayrollRules): RulesValues => ({ ...rates, partMonth: partMonthOptions[partMonth] ?? null });
export const rulesPayload = ({ partMonth, ...rates }: RulesValues): PayrollRules => ({ ...rates, partMonth: partMonth?.value === "1" ? 1 : partMonth?.value === "2" ? 2 : partMonth?.value === "3" ? 3 : 0 });
