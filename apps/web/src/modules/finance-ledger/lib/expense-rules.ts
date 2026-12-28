import { z } from "zod";
import { formatMoney } from "@/shared/procurement/price";
import { amountLimit, option, words } from "./expense-forms";
import type { CashBox, ExpenseType } from "./expenses";
import { ledgerDate } from "./ledger";

const maybeNumber = z.number().nullish().transform((value) => value ?? null); const text = z.string().nullish().transform((value) => value ?? null);
const limitSchema = z.object({ of: z.string(), one: maybeNumber, month: maybeNumber });
const rulesSchema = z.object({ fromDate: z.string(), receiptFrom: z.number(), oldestDays: z.number(), advanceDays: z.number(), longestAdvanceDays: z.number(), advanceLimit: maybeNumber, reminderDays: z.number(), longestTripDays: z.number(), longestBillDays: z.number(), mostSpreadMonths: z.number(),
  cashDifferenceAccountId: text, cashDifferenceAccount: text, advanceRate: z.literal([0, 1]), assetFrom: maybeNumber, limits: limitSchema.array().nullish().transform((value) => value ?? []), reason: text });
export type ExpenseRules = z.infer<typeof rulesSchema>;
export const rulesChangeSchema = rulesSchema.extend({ id: z.string(), status: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string(), decidedBy: text, decidedAt: text, decisionReason: text, before: rulesSchema.nullish().transform((value) => value ?? null) });
export type RulesChange = z.infer<typeof rulesChangeSchema>;
const maybeChange = rulesChangeSchema.nullish().transform((value) => value ?? null);
export const rulesStateSchema = z.object({ inUse: rulesChangeSchema, next: maybeChange, waiting: maybeChange });

/** The rules a company has before it sets any. They carry no number of a change. */
export const isUsual = (rules: { id: string }) => /^[0-]*$/.test(rules.id);
/** Ten years, the longest time the server takes. */
export const mostDaysAllowed = 3660;
const whole = (from: number, to: number, unit: string) => z.number({ message: `Enter ${from} to ${to} ${unit}` }).int(`Enter whole ${unit}`).min(from, `Enter ${from} to ${to} ${unit}`).max(to, `Enter ${from} to ${to} ${unit}`);
const days = whole(1, mostDaysAllowed, "days");
export const rulesFormSchema = z.object({ receiptFrom: z.number({ message: "Enter an amount, or 0 for every cost" }).min(0, "Enter zero or more"), oldestDays: days, advanceDays: days, longestAdvanceDays: days, reminderDays: whole(1, 366, "days"), longestTripDays: days, longestBillDays: days, mostSpreadMonths: whole(2, 600, "months"),
  advanceLimit: amountLimit, assetFrom: amountLimit, advanceRate: z.enum(["0", "1"]), differences: option, limits: z.object({ of: z.string(), one: amountLimit, month: amountLimit }).array(), fromDate: z.date({ message: "Choose the first day" }).nullable().refine((value): boolean => Boolean(value), "Choose the first day"), reason: words(500) })
  .refine((form) => form.advanceDays <= form.longestAdvanceDays, { path: ["advanceDays"], message: "This cannot be more than the longest time" });
export type RulesFormValues = z.infer<typeof rulesFormSchema>;

const advanceRates = ["The rate of the advance", "The rate of the day of the claim"] as const;
const count = (unit: string) => (value: number) => `${value} ${unit}`;

/** What a change alters, in words: each rule with its old and its new value. */
export function rulesChanges(before: ExpenseRules, after: ExpenseRules, symbol: string | null, types: readonly ExpenseType[], boxes: readonly CashBox[]) {
  const money = (value: number | null, none: string, of = symbol) => value === null ? none : formatMoney(value, of ?? ""); const inDays = count("days");
  const rows: [string, string, string][] = [
    ["Receipt needed from", money(before.receiptFrom, ""), money(after.receiptFrom, "")], ["Oldest cost", inDays(before.oldestDays), inDays(after.oldestDays)], ["Most for one advance", money(before.advanceLimit, "No limit"), money(after.advanceLimit, "No limit")],
    ["Usual time to account for an advance", inDays(before.advanceDays), inDays(after.advanceDays)], ["Longest time to account for an advance", inDays(before.longestAdvanceDays), inDays(after.longestAdvanceDays)], ["Between reminders", inDays(before.reminderDays), inDays(after.reminderDays)],
    ["Costs paid from an advance", advanceRates[before.advanceRate], advanceRates[after.advanceRate]], ["Longest trip", inDays(before.longestTripDays), inDays(after.longestTripDays)], ["Latest day a bill is due", inDays(before.longestBillDays), inDays(after.longestBillDays)],
    ["Longest time to spread a cost", count("months")(before.mostSpreadMonths), count("months")(after.mostSpreadMonths)], ["Petty cash differences go to", before.cashDifferenceAccount ?? "Not chosen", after.cashDifferenceAccount ?? "Not chosen"], ["Smallest project asset", money(before.assetFrom, "No smallest amount"), money(after.assetFrom, "No smallest amount")],
  ];
  for (const id of new Set([...before.limits, ...after.limits].map((item) => item.of))) {
    const old = before.limits.find((item) => item.of === id); const now = after.limits.find((item) => item.of === id); const box = boxes.find((item) => item.id === id); const name = box?.name ?? types.find((item) => item.id === id)?.name ?? "A petty cash box"; const own = box ? box.currency.symbol : types.some((item) => item.id === id) ? symbol : "";
    rows.push([`${name}, one ${box ? "payment" : "cost"}`, money(old?.one ?? null, "No limit", own), money(now?.one ?? null, "No limit", own)], [`${name}, one person in a month`, money(old?.month ?? null, "No limit", own), money(now?.month ?? null, "No limit", own)]);
  }
  return rows.filter(([, from, to]) => from !== to).map(([label, from, to]) => ({ label, from, to }));
}

export const countsFrom = (rules: RulesChange) => isUsual(rules) ? "The usual rules, until this company sets its own" : `Counts from ${ledgerDate(rules.fromDate)}`;
