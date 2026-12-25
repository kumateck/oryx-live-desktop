import { z } from "zod";
import type { AccessRule } from "@/shared/auth/access";
import { accountsAccess, creditLossesAccess, dailyWorkAccess, entriesAccess, factsAccess, fundingPaymentsAccess, fundingProofAccess, loansAccess, rebatesAccess, openItemsAccess, ratesAccess, statementsAccess, stockValueAccess } from "./access";
import { chosen, ledgerPath, localDay } from "./ledger";

// The numbers are the server's.
export const monthStatus = { open: 0, closing: 1, closed: 2 } as const;
export const taskState = { ready: 0, toSign: 1, blocked: 2 } as const;
export const taskStateLabel = (task: Pick<CloseTask, "state" | "outdated">) => task.state === taskState.ready ? "Ready" : task.state === taskState.blocked ? "Put right first" : task.outdated ? "Sign again" : "To sign";
export const signResults = [{ value: "0", label: "Done and right" }, { value: "1", label: "Not needed this month" }, { value: "2", label: "There is a problem" }] as const;
export const signResultLabel = (result: number) => signResults.find((item) => item.value === String(result))?.label ?? "Other";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const maybeCurrency = currency.nullish().transform((value) => value ?? null);
const month = z.object({ id: z.string(), number: z.number(), startDate: z.string(), endDate: z.string(), status: z.number(), closedBy: text, closedAt: text, isNextToClose: z.boolean(), isLastClosed: z.boolean(), reopeningWaits: z.boolean() });
export type CloseMonth = z.infer<typeof month>;
const year = z.object({ year: z.number(), startDate: z.string(), endDate: z.string(), months: month.array(), profit: z.number(), profitToMove: z.number(), moved: z.boolean(),
  transfer: z.object({ id: z.string(), number: maybeNumber, status: z.number() }).nullish().transform((value) => value ?? null) });
export type CloseYear = z.infer<typeof year>;
export const closeOverviewSchema = z.object({ years: year.array() });
const task = z.object({ key: z.string(), name: z.string(), detail: z.string(), state: z.number(), page: text, canSign: z.boolean(), signerId: text, seen: text, outdated: z.boolean(), result: maybeNumber, evidence: text, signedBy: text, signedAt: text });
export type CloseTask = z.infer<typeof task>;
const reopening = z.object({ id: z.string(), reason: z.string(), status: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string(), decidedBy: text, decidedAt: text, decisionReason: text, ownMayApprove: z.boolean().default(false) });
export type Reopening = z.infer<typeof reopening>;
export const closeMonthSchema = z.object({ id: z.string(), year: z.number(), number: z.number(), startDate: z.string(), endDate: z.string(), status: z.number(), isLastClosed: z.boolean(), tasks: task.array(), ready: z.boolean(), signedByMe: z.boolean(), lateFacts: z.number(),
  closings: z.object({ closedBy: text, closedAt: z.string() }).array(), reopenings: reopening.array() });
export type CloseMonthDetail = z.infer<typeof closeMonthSchema>;
export const revaluationSchema = z.object({ asOf: z.string(), takenBackOn: z.string(), needed: z.number(), posted: z.number(), toPost: z.number(), outstanding: z.boolean(), refusal: text,
  lines: z.object({ accountId: z.string(), number: z.string(), name: z.string(), currency, currencyAmount: z.number(), ledger: z.number(), rate: maybeNumber, rateDate: text, rateBase: maybeCurrency, rateQuote: maybeCurrency, value: maybeNumber, difference: maybeNumber }).array() });
export type Revaluation = z.infer<typeof revaluationSchema>;

export const monthName = (startDate: string) => localDay(startDate).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
export const shortMonth = (startDate: string) => localDay(startDate).toLocaleDateString("en-GB", { month: "short" });
/** A company's financial year may start in any month, so a year that spans two shows both. */
export const yearName = (item: Pick<CloseYear, "startDate" | "endDate">) => { const [first, last] = [item.startDate.slice(0, 4), item.endDate.slice(0, 4)]; return first === last ? first : `${first}/${last}`; };
/** The month in the address; otherwise the one to close next, and when all are closed the last. */
export function shownMonth(years: readonly CloseYear[], asked: string | null): CloseMonth | null {
  const months = years.flatMap((item) => item.months);
  return months.find((item) => item.id === asked) ?? months.find((item) => item.isNextToClose) ?? months.find((item) => item.isLastClosed) ?? null;
}
/** The profit moves once every month of the year is closed and the books of the next year are open. */
export const canMoveProfit = (item: CloseYear, years: readonly CloseYear[]) => !item.moved && item.transfer?.status !== 0 && item.months.every((one) => one.status === monthStatus.closed) && years.some((other) => other.year === item.year + 1);
export const closePath = (company: string, period: string) => `${ledgerPath("close", company)}&${new URLSearchParams({ period }).toString()}`;

const taskPages: Readonly<Record<string, { path: "waiting" | "entries" | "rates" | "open-items" | "stock-value" | "statements" | "accounts" | "loans" | "funding-payments" | "funding-proof" | "rebates" | "daily-work" | "credit-losses"; label: string; access: AccessRule }>> = {
  waiting: { path: "waiting", label: "Open facts", access: factsAccess }, entries: { path: "entries", label: "Open entries", access: entriesAccess }, rates: { path: "rates", label: "Open rates", access: ratesAccess },
  "open-items": { path: "open-items", label: "Open items", access: openItemsAccess }, "stock-value": { path: "stock-value", label: "Open stock value", access: stockValueAccess },
  statements: { path: "statements", label: "Open statements", access: statementsAccess }, accounts: { path: "accounts", label: "Open accounts", access: accountsAccess },
  "daily-work": { path: "daily-work", label: "Open daily work", access: dailyWorkAccess },
  rebates: { path: "rebates", label: "Open rebates", access: rebatesAccess },
  loans: { path: "loans", label: "Open loans", access: loansAccess }, "funding-payments": { path: "funding-payments", label: "Open bank payments", access: fundingPaymentsAccess }, "funding-proof": { path: "funding-proof", label: "Open the comparison", access: fundingProofAccess },
  "credit-losses": { path: "credit-losses", label: "Open expected losses", access: creditLossesAccess },
};
/** Where a task is put right. A page this version does not know, or one that is no page, gives none. */
export const taskPage = (item: CloseTask, company: string) => { const found = item.page ? taskPages[item.page] : undefined; return found ? { to: ledgerPath(found.path, company), label: found.label, access: found.access } : null; };
export const revaluationPage = "revaluation";

export const signFormSchema = z.object({ result: chosen("Choose the result"), evidence: z.string().trim().min(1, "Say what proves it").max(1000, "Keep this within 1000 characters") });
export type SignFormValues = z.infer<typeof signFormSchema>;
export const signResultNumber = (value: string | undefined) => ([0, 1, 2] as const).find((item) => String(item) === value);
