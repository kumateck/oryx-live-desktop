import { z } from "zod";
import { formatMoney } from "@/shared/procurement/price";
import { accountTypes, dateText, dayInBooks, ledgerDate, ledgerRoot, localDay, trialBalanceSchema, type LedgerCompany } from "./ledger";

// The numbers are the server's.
export const statementKind = { trialBalance: 0, profitAndLoss: 1, balanceSheet: 2 } as const;
export const statementRow = { heading: 0, account: 1, calculated: 2, total: 3 } as const;
export const statementViews = [{ view: "profit-and-loss", label: "Profit and loss", kind: statementKind.profitAndLoss }, { view: "balance-sheet", label: "Balance sheet", kind: statementKind.balanceSheet }, { view: "trial-balance", label: "Trial balance", kind: statementKind.trialBalance }] as const;
export type StatementView = (typeof statementViews)[number]["view"];
export type StatementComparison = "none" | "previous" | "dates";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const rowSchema = z.object({ kind: z.number(), label: z.string(), accountId: text, number: text, amount: maybeNumber, comparison: maybeNumber });
export type StatementRow = z.infer<typeof rowSchema>;
export const statementSchema = z.object({ kind: z.number(), from: text, to: z.string(), compareFrom: text, compareTo: text, currency, rows: rowSchema.array(), ungroupedAccounts: z.number() });
export type Statement = z.infer<typeof statementSchema>;
export const statementExportSchema = z.object({ company: z.string(), notice: z.string(), exportedAt: z.string(), exportedBy: text,
  statement: statementSchema.nullish().transform((value) => value ?? null), trialBalance: trialBalanceSchema.nullish().transform((value) => value ?? null) });
export type StatementExport = z.infer<typeof statementExportSchema>;
const movementSchema = z.object({ id: z.string(), entryId: z.string(), entryNumber: z.number(), date: z.string(), reason: z.string(), note: text, sourceType: maybeNumber, sourceReference: text, debit: z.number(), credit: z.number(), balance: z.number() });
export type Movement = z.infer<typeof movementSchema>;
export const movementsSchema = z.object({ account: z.object({ number: z.string(), name: z.string(), type: z.number() }), currency, opening: z.number(), debit: z.number(), credit: z.number(), closing: z.number(), data: movementSchema.array() });

/** An amount below zero stands in brackets, as on a printed statement. */
export const statementAmount = (amount: number | null, symbol: string | null) => amount === null ? "" : amount < 0 ? `(${formatMoney(-amount, symbol)})` : formatMoney(amount, symbol);
export const statementDates = (from: string | null, to: string) => from ? `${ledgerDate(from)} to ${ledgerDate(to)}` : ledgerDate(to);

/** The first day of the financial year that holds a day; past either end of the books, the nearest year's. */
export function yearStart(company: LedgerCompany, day: string): string {
  const starts = new Map<number, string>();
  for (const period of company.periods) { const start = period.startDate.slice(0, 10); const known = starts.get(period.year); if (!known || start < known) starts.set(period.year, start); }
  const sorted = [...starts.values()].sort();
  return sorted.filter((start) => start <= day).at(-1) ?? sorted[0] ?? company.firstDate.slice(0, 10);
}

/** The period just before, of equal length: whole calendar months step back by months, anything else by days. */
export function previousPeriod(from: string, to: string): { from: string; to: string } {
  const start = localDay(from); const end = localDay(to);
  const before = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1);
  const wholeMonths = start.getDate() === 1 && new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1).getDate() === 1;
  const months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + 1;
  // Rounded, because a day on which the clocks change is not 24 hours long.
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  return { from: dateText(wholeMonths ? new Date(start.getFullYear(), start.getMonth() - months, 1) : new Date(before.getFullYear(), before.getMonth(), before.getDate() - days)), to: dateText(before) };
}
export function previousMonthEnd(day: string): string { const date = localDay(day); return dateText(new Date(date.getFullYear(), date.getMonth(), 0)); }

/** What a statement address asks for. One day is `to`; `from` is kept for the profit and loss. */
export interface StatementChoice { view: StatementView; from: string; to: string; compare: StatementComparison; compareFrom: string; compareTo: string }

export function addressDay(value: string | null): string | null { return value && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateText(localDay(value)) === value ? value : null; }

/** Reads the address and fills what it leaves out, so a statement always has complete dates in the right order. */
export function readChoice(params: URLSearchParams, company: LedgerCompany, today?: Date): StatementChoice {
  const view = statementViews.find((item) => item.view === params.get("view"))?.view ?? "profit-and-loss";
  const to = addressDay(params.get("to")) ?? dateText(dayInBooks(company, today));
  const ordered = (from: string | null, last: string) => { const start = from ?? yearStart(company, last); if (start <= last) return start; const year = yearStart(company, last); return year <= last ? year : last; };
  const from = ordered(addressDay(params.get("from")), to);
  const asked = params.get("compare");
  const compare = asked === "previous" || asked === "dates" ? asked : "none";
  const before = view === "profit-and-loss" ? previousPeriod(from, to) : { from: previousPeriod(from, to).from, to: previousMonthEnd(to) };
  const compareTo = (compare === "dates" ? addressDay(params.get("compareTo")) : null) ?? before.to;
  const compareFrom = ordered((compare === "dates" ? addressDay(params.get("compareFrom")) : null) ?? before.from, compareTo);
  return { view, from, to, compare, compareFrom, compareTo };
}

export const choiceParams = (choice: StatementChoice, company: string) => new URLSearchParams({ company, view: choice.view, from: choice.from, to: choice.to,
  ...(choice.compare === "none" ? {} : { compare: choice.compare }), ...(choice.compare === "dates" ? { compareFrom: choice.compareFrom, compareTo: choice.compareTo } : {}) });

/** The lines behind one figure. Balances open at the start of their financial year; the rest of the address leads back to the same statement. */
export function movementsPath(accountId: string, choice: StatementChoice, company: LedgerCompany): string {
  const params = choiceParams(choice, company.id);
  if (choice.view !== "profit-and-loss") params.set("from", yearStart(company, choice.to));
  return `${ledgerRoot}/accounts/${encodeURIComponent(accountId)}/movements?${params.toString()}`;
}
/** Back to the statement a movements page was opened from; without one named, the statement an account of this type belongs to. */
export function statementPath(movements: URLSearchParams, company: string, accountType: number): string {
  const params = new URLSearchParams(movements); params.set("company", company);
  const inProfit = ["Income", "Expense"].includes(accountTypes[accountType]?.label ?? "");
  if (!params.has("view")) params.set("view", inProfit ? "profit-and-loss" : "balance-sheet");
  return `${ledgerRoot}/statements?${params.toString()}`;
}
