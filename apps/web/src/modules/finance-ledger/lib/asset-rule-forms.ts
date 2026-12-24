import { z } from "zod";
import { blank, checkPlan, given, planRequest } from "./asset-forms";
import { assetKind, methodLabel, numberFrom, percentText, planText } from "./assets";
import { newestRule, type RuleRows, type RuleSet, type RuleValues } from "./asset-rules";
import { dateText, type LedgerCompany } from "./ledger";
import { statementAmount } from "./statements";

const maybeAmount = z.union([z.number(), z.nan()]);
const option = z.object({ value: z.string().min(1), label: z.string() });
const when = { from: z.date({ message: "Choose the day" }).nullable(), reason: z.string().trim().max(500, "Keep this within 500 characters") };
const classShape = z.object({ name: z.string().trim().min(1, "Name the class").max(100, "Keep this within 100 characters"), kind: option.nullable(), method: option.nullable(), months: maybeAmount, yearRate: maybeAmount, units: maybeAmount, residual: maybeAmount, factory: z.boolean(), nextMonth: z.boolean(), taxClass: option.nullable(), ...when });
export type ClassFormValues = z.infer<typeof classShape>;
export const classFormSchema = classShape.superRefine((values, context) => {
  const wrong = (path: keyof ClassFormValues, message: string) => context.addIssue({ code: "custom", path: [path], message });
  if (numberFrom([0, 1, 2], values.kind?.value) === undefined) wrong("kind", "Choose what is in it");
  checkPlan({ ...values, units: 1 }, wrong);
  if (values.residual > 100) wrong("residual", "Enter from 0 to 100");
  if (!values.from) wrong("from", "Choose the day");
});
const percent = (share: number | null) => share === null ? blank : Number((share * 100).toFixed(4));
export const classValues = (values: RuleValues | null) => ({ method: values ? { value: String(values.method), label: methodLabel(values.method) } : null, months: values?.lifeMonths ?? blank, yearRate: percent(values?.yearRate ?? null), units: blank, residual: values ? percent(values.residualShare) : blank, factory: values?.factory ?? false, nextMonth: values?.fromNextMonth ?? false });
export function classRuleRequest(values: ClassFormValues, basedOn: string | null) {
  const plan = planRequest(values); const leased = values.kind?.value === String(assetKind.rightOfUse);
  return { fromDate: values.from ? dateText(values.from) : "", basedOn, reason: values.reason || null, values: { method: plan.method, lifeMonths: plan.months, yearRate: plan.yearRate, residualShare: plan.method === 0 ? 0 : Number(((given(values.residual) ?? 0) / 100).toFixed(6)), factory: values.factory, fromNextMonth: !leased && values.nextMonth, taxClass: leased ? null : values.taxClass?.value ?? null } };
}

export const leaseRuleSchema = z.object({ shortMonths: z.number({ message: "Enter the months" }).int("Enter whole months").min(0, "Enter zero or more").max(12, "The accounting rules allow at most 12"), lowValue: maybeAmount, ...when }).superRefine((values, context) => {
  if (values.lowValue <= 0) context.addIssue({ code: "custom", path: ["lowValue"], message: "Enter an amount above zero, or leave it empty" });
  if (!values.from) context.addIssue({ code: "custom", path: ["from"], message: "Choose the day" });
});
export type LeaseRuleValues = z.infer<typeof leaseRuleSchema>;

/** The first day new rules may count from. Only the first ones may reach back, because they change nothing that was approved. */
export function firstRuleDay(company: LedgerCompany, set: RuleSet, today = new Date()): Date {
  const newest = newestRule(set); const now = dateText(today);
  const [year = 2000, month = 1, day = 1] = (newest ? newest.fromDate > now ? newest.fromDate : now : company.firstDate ?? now).split("-").map(Number); return new Date(year, month - 1, day);
}

export const classRuleRows = (taxName: (key: string) => string) => (values: RuleValues): RuleRows => [
  ["Depreciation", planText({ method: values.method, months: values.lifeMonths, yearRate: values.yearRate, units: null, residual: 0 }).replace(/, 0 in its life$/, "")], ["Worth at the end", percentText(values.residualShare)],
  ["First month charged", values.fromNextMonth ? "The month after it is ready" : "The month it is ready"], ["Cost goes to", values.factory ? "Overhead, which batches take" : "Depreciation of the month"], ["Class in the tax book", values.taxClass ? taxName(values.taxClass) : "None"]];
export const leaseRuleRows = (symbol: string | null) => (values: RuleValues): RuleRows => [
  ["Short lease", values.shortMonths ? `Up to ${values.shortMonths} months` : "None: every lease is on the balance sheet"], ["Low value", values.lowValue === null ? "No limit" : `Up to ${statementAmount(values.lowValue, symbol)} when new`]];
