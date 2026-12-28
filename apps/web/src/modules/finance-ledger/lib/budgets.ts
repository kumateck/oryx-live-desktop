import { z } from "zod";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { formatMoney } from "@/shared/procurement/price";
import { words } from "./expense-forms";
import { chosen, dateText, ledgerKeys as k, ledgerPath, ledgerRoot, localDay, type LedgerCompany } from "./ledger";

// The numbers are the server's.
export const budgetKind = { original: 0, revision: 1, transfer: 2, forecast: 3 } as const;
export const budgetStatus = { draft: 0, waiting: 1, approved: 2, rejected: 3, discarded: 4 } as const;
export const budgetStart = { empty: 0, lastYear: 1, version: 2 } as const;
export const overAction = { nothing: 0, warn: 1, stop: 2 } as const;
export const heldOutcome = { notChecked: 0, within: 1, cannotCheck: 2, warning: 3, stopped: 4 } as const;
const kinds = ["Original budget", "Revision", "Move of budget", "Forecast"]; const states = ["Draft", "Awaiting approval", "Approved", "Rejected", "Discarded"];
export const kindLabel = (kind: number) => kinds[kind] ?? "Budget";
export const budgetStatusLabel = (status: number) => states[status] ?? "Unknown";
export const actionOptions: readonly SelectOption[] = [{ value: "0", label: "Do nothing" }, { value: "1", label: "Warn and ask for a reason" }, { value: "2", label: "Stop until another person allows it" }];
export const basisOptions: readonly SelectOption[] = [{ value: "0", label: "The year so far" }, { value: "1", label: "The month alone" }, { value: "2", label: "The quarter" }, { value: "3", label: "The whole year" }];
const labelOf = (options: readonly SelectOption[], value: number) => options.find((item) => item.value === String(value))?.label ?? "–";
export const actionLabel = (action: number) => labelOf(actionOptions, action);
export const basisLabel = (basis: number) => labelOf(basisOptions, basis);
export const outcomeLabel = (outcome: number) => ["Not checked", "Within budget", "Cannot check", "Over, with a reason", "Over, allowed by another person"][outcome] ?? "–";

/** The keys of each kind of budget. A revision uses those of a budget. */
export const budgetStepKeys = (kind: number) => kind === budgetKind.forecast ? { edit: k.editForecast, submit: k.submitForecast, approve: k.approveForecast, reject: k.rejectForecast }
  : kind === budgetKind.transfer ? { edit: null, submit: null, approve: k.approveMove, reject: k.rejectMove } : { edit: k.editBudget, submit: k.submitBudget, approve: k.approveBudget, reject: k.rejectBudget };

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const list = <T extends z.ZodType>(item: T) => item.array().nullish().transform((value) => value ?? []);
const link = z.object({ id: z.string(), number: z.number(), name: text }).nullish().transform((value) => value ?? null);

export const costCentreSchema = z.object({ id: z.string(), code: z.string(), name: z.string(), departmentId: text, department: text, managerId: text, manager: text, isClosed: z.boolean(), version: z.number() });
export type CostCentre = z.infer<typeof costCentreSchema>;
const named = z.object({ id: z.string(), name: text });
export const centreChoicesSchema = z.object({ departments: list(named), people: list(named) });
export const centreFormSchema = z.object({ code: words(20).min(1, "Enter a code").regex(/^[A-Za-z0-9.-]*$/, "Use letters, digits, dots or dashes"), name: words(200).min(1, "Enter the name"), department: chosenOrNone(), manager: chosenOrNone(), closed: z.boolean() });
export type CentreFormValues = z.infer<typeof centreFormSchema>;
function chosenOrNone() { return z.object({ value: z.string(), label: z.string() }).nullable(); }

export const budgetRowSchema = z.object({ id: z.string(), year: z.number(), number: z.number(), kind: z.number(), name: z.string(), reason: text, status: z.number(), isCurrent: z.boolean(), actualMonths: z.number(), income: z.number(), costs: z.number(),
  createdBy: text, createdAt: z.string(), submittedBy: text, decidedBy: text, decidedAt: text, decisionReason: text, version: z.number() });
export type BudgetRow = z.infer<typeof budgetRowSchema>;
const lineSchema = z.object({ id: z.string(), accountId: z.string(), accountNumber: z.string(), accountName: z.string(), accountType: z.number(), costCentreId: text, costCentreCode: text, costCentreName: text, months: z.number().array(), total: z.number(), before: maybeNumber });
export type BudgetLine = z.infer<typeof lineSchema>;
export const budgetSchema = budgetRowSchema.extend({ startDate: z.string(), ownWork: z.boolean(), basedOn: link, lines: list(lineSchema), removed: list(lineSchema), moves: list(z.object({ from: z.string(), to: z.string(), months: z.number().array(), total: z.number() })) });
export type Budget = z.infer<typeof budgetSchema>;
export const budgetExportSchema = z.object({ notice: z.string(), company: z.string(), exportedBy: text, exportedAt: z.string(), budget: budgetSchema });
export const importAnswerSchema = z.object({ loaded: z.number(), problems: list(z.object({ row: z.number(), reason: z.string() })) });

const figures = { original: z.number(), budget: z.number(), actual: z.number(), committed: z.number(), difference: z.number(), yearBudget: z.number(), yearForecast: maybeNumber };
export const comparisonSchema = z.object({ year: z.number(), startDate: z.string(), original: link, current: link, forecast: link, costCentres: list(z.string()),
  rows: z.object({ ...figures, kind: z.number(), label: z.string(), accountId: text, number: text, notBudgeted: z.boolean(), centres: list(z.object({ ...figures, costCentreId: text, label: z.string() })) }).array() });
export type ComparisonRow = z.infer<typeof comparisonSchema>["rows"][number];
export type ComparisonCentre = ComparisonRow["centres"][number];
const monthSchema = z.object({ from: z.string(), to: z.string(), original: z.number(), budget: z.number(), actual: z.number(), committed: z.number(), difference: z.number(), forecast: maybeNumber });
export type BudgetMonth = z.infer<typeof monthSchema>;
export const monthsSchema = z.object({ account: z.object({ id: z.string(), number: z.string(), name: z.string() }), months: monthSchema.array(), total: monthSchema });

export const budgetRuleSchema = z.object({ id: z.string(), accountId: text, account: text, fromDate: z.string(), action: z.number(), basis: z.number(), tolerancePercent: z.number(), reason: text, status: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string(),
  ownMayApprove: z.boolean().default(false), decidedBy: text, decisionReason: text });
export type BudgetRule = z.infer<typeof budgetRuleSchema>;
/** A row of the list has no id of its own: what is held is the sum of the rows of one source, stage and place. */
export const heldSchema = z.object({ sourceKey: z.string(), reference: text, description: text, stage: z.number(), account: text, costCentre: text, date: z.string(), open: z.number(), outcome: z.number(), message: text, reason: text })
  .transform((row) => ({ ...row, id: [row.sourceKey, row.stage, row.date, row.account, row.costCentre].join("|") }));
export type HeldMoney = z.output<typeof heldSchema>;

/** Years a budget can be for. The server knows how far ahead the company plans and refuses the rest. */
export function budgetYears(company: LedgerCompany, today = new Date()): number[] {
  const first = Math.min(...company.periods.map((period) => period.year), localDay(company.firstDate).getFullYear());
  return Array.from({ length: Math.max(first, today.getFullYear()) + 5 - first + 1 }, (_, index) => first + index);
}
export const thisYear = (company: LedgerCompany, today = new Date()) => {
  const day = dateText(today); const open = company.periods.filter((period) => period.startDate.slice(0, 10) <= day).at(-1);
  return open?.year ?? budgetYears(company, today)[0] ?? today.getFullYear();
};
/** The twelve months of a financial year, in words. */
export const monthNames = (startDate: string) => Array.from({ length: 12 }, (_, index) => { const first = localDay(startDate); return new Date(first.getFullYear(), first.getMonth() + index, 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" }); });
export const centreText = (line: Pick<BudgetLine, "costCentreCode" | "costCentreName">) => line.costCentreCode ? `${line.costCentreCode} ${line.costCentreName ?? ""}`.trim() : "Whole company";
export const signed = (amount: number, symbol: string | null) => amount < 0 ? `(${formatMoney(-amount, symbol)})` : formatMoney(amount, symbol);
export const budgetPath = (id: string, company: string) => `${ledgerRoot}/budgets/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

/** What the address of the comparison says, so a link opens the same figures. */
export interface ComparisonChoice { year: number; from: number; to: number; centre: string | null; own: boolean; split: boolean }
const within = (value: string | null, low: number, high: number, standard: number) => { const number = Number(value); return value && Number.isInteger(number) && number >= low && number <= high ? number : standard; };
export function readComparison(params: URLSearchParams, company: LedgerCompany, mayAll: boolean, mayOwn: boolean): ComparisonChoice {
  const from = within(params.get("from"), 1, 12, 1);
  return { year: within(params.get("year"), 1900, 2200, thisYear(company)), from, to: Math.max(from, within(params.get("to"), 1, 12, 12)), centre: params.get("centre"), own: mayOwn && (!mayAll || params.get("own") === "1"), split: params.get("split") === "1" };
}
export const comparisonParams = (choice: ComparisonChoice, company: string): Record<string, string> => ({ company, year: String(choice.year), from: String(choice.from), to: String(choice.to),
  ...(choice.centre ? { centre: choice.centre } : {}), ...(choice.own ? { own: "1" } : {}), ...(choice.split ? { split: "1" } : {}) });
/** The posted lines behind one month of one account, without the entry that moves the profit of a year. */
export function monthEntriesPath(account: string, month: Pick<BudgetMonth, "from" | "to">, company: string, centre: string | null | undefined): string {
  const params = new URLSearchParams({ company, from: month.from.slice(0, 10), to: month.to.slice(0, 10), budget: "1", ...(centre ? { centre } : centre === null ? { centre: "none" } : {}) });
  return `${ledgerRoot}/accounts/${encodeURIComponent(account)}/movements?${params.toString()}`;
}
export const comparisonPath = (company: string) => ledgerPath("budget-comparison", company);

/** A number field that is emptied gives NaN. */
const maybeAmount = z.union([z.nan().transform((): number | null => null), z.number().nullable()]);
const name = words(100).min(1, "Enter a name"); const reason = words(500);
const yearField = z.number({ message: "Enter the year" }).int("Enter the year").min(2000, "Enter the year").max(2100, "Enter the year");
export const startOptions: readonly SelectOption[] = [{ value: "0", label: "Empty" }, { value: "1", label: "What was posted last year" }];
export const newBudgetSchema = z.object({ year: yearField, name, start: chosen("Choose where the lines come from"), actualMonths: maybeAmount, changePercent: maybeAmount, reason })
  .refine((value) => value.start?.value !== "1" || (value.actualMonths !== null && Number.isInteger(value.actualMonths) && value.actualMonths >= 1 && value.actualMonths <= 12), { path: ["actualMonths"], message: "Enter from 1 to 12 months" })
  .refine((value) => value.changePercent === null || (value.changePercent >= -100 && value.changePercent <= 1000), { path: ["changePercent"], message: "Enter from -100 to 1000 percent" });
export type NewBudgetValues = z.infer<typeof newBudgetSchema>;
export const newForecastSchema = z.object({ year: yearField, name, actualMonths: z.number({ message: "Enter from 0 to 12 months" }).int("Enter whole months").min(0, "Enter from 0 to 12 months").max(12, "Enter from 0 to 12 months"), reason });
export type NewForecastValues = z.infer<typeof newForecastSchema>;

export const spreadOptions: readonly SelectOption[] = [{ value: "0", label: "The same every month" }, { value: "1", label: "As last year ran" }, { value: "months", label: "I enter each month" }];
const moved = { fromAccount: chosen("Choose the account that gives"), fromCentre: chosenOrNone(), toAccount: chosen("Choose the account that gets"), toCentre: chosenOrNone() };
export const moveSchema = z.object({ ...moved, amount: z.number({ message: "Enter the amount of a month" }).positive("Enter an amount above zero"), first: chosen("Choose the first month"), last: chosen("Choose the last month"), reason: reason.min(1, "Give the reason") })
  .refine((value) => !value.first || !value.last || Number(value.first.value) <= Number(value.last.value), { path: ["last"], message: "The last month is not before the first" })
  .refine((value) => value.fromAccount?.value !== value.toAccount?.value || value.fromCentre?.value !== value.toCentre?.value, { path: ["toAccount"], message: "Choose two different places" });
export type MoveValues = z.infer<typeof moveSchema>;
export const moveMonths = (values: MoveValues) => Array.from({ length: 12 }, (_, index) => values.first && values.last && index >= Number(values.first.value) && index <= Number(values.last.value) ? values.amount : 0);

export const lineFormSchema = z.object({ account: chosen("Choose an income or cost account"), centre: chosenOrNone(), spread: chosen("Choose how to enter it"), total: maybeAmount, months: maybeAmount.array().length(12) })
  .refine((value) => value.spread?.value === "months" || value.total !== null, { path: ["total"], message: "Enter the total of the year" });
export type LineFormValues = z.infer<typeof lineFormSchema>;
export const sumOf = (months: readonly (number | null)[]) => Number(months.reduce<number>((total, month) => total + (month === null || Number.isNaN(month) ? 0 : month), 0).toFixed(6));

export const ruleFormSchema = z.object({ account: chosenOrNone(), action: chosen("Choose what happens"), basis: chosen("Choose the months"), tolerance: z.number({ message: "Enter from 0 to 100 percent" }).min(0, "Enter from 0 to 100 percent").max(100, "Enter from 0 to 100 percent"),
  from: z.date().nullable().refine((value): boolean => Boolean(value), "Choose the day it starts"), reason: reason.min(1, "Give the reason") });
export type RuleFormValues = z.infer<typeof ruleFormSchema>;
