import { z } from "zod";
import { accountTypes, chosen, currencyName, ledgerDate, ledgerRoot, localDay } from "./ledger";

// The numbers are the server's.
export type GroupPageName = "groups" | "group-statements" | "group-balances" | "group-entries" | "group-entries/new" | "group-rates" | "group-accounts";
export const groupPath = (page: GroupPageName, group: string) => `${ledgerRoot}/${page}?group=${encodeURIComponent(group)}`;
export const groupReportPath = (id: string, group: string) => `${ledgerRoot}/group-statements/${encodeURIComponent(id)}?group=${encodeURIComponent(group)}`;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const list = <T extends z.ZodType>(item: T) => item.array().nullish().transform((value) => value ?? []);
const ownershipSchema = z.object({ id: z.string(), date: z.string(), share: z.number(), price: z.number(), cost: z.number(), postInBooks: z.boolean(), reason: text, status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type OwnershipChange = z.infer<typeof ownershipSchema>;
/** A company without an id is one this person may not open: it has no name, share or figures here. */
const memberSchema = z.object({ companyId: text, name: z.string(), isParent: z.boolean(), share: maybeNumber, ledgerCurrency: currency.nullish().transform((value) => value ?? null), unmatchedAccounts: z.number(), changes: list(ownershipSchema) });
export type GroupMember = z.infer<typeof memberSchema>;
export const groupSchema = z.object({ id: z.string(), name: z.string(), currency, version: z.number(), practice: z.boolean(), companies: list(memberSchema) });
export type FinanceGroup = z.infer<typeof groupSchema>;
export const shareText = (share: number | null) => share === null ? "No share yet" : share === 0 ? "Sold" : `${share.toLocaleString("en-US", { maximumFractionDigits: 4 })}%`;
export const changeTitle = (change: OwnershipChange) => `${shareText(change.share)} from ${ledgerDate(change.date)}`;

export const rateKinds = [{ value: "0", label: "On one day" }, { value: "1", label: "Average of a month" }] as const;
export const groupRateSchema = z.object({ id: z.string(), kind: z.number(), date: z.string(), baseCurrency: currency, quoteCurrency: currency, rate: z.number(), source: text, status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type GroupRate = z.infer<typeof groupRateSchema>;
export const inflationSchema = z.object({ currency, year: z.number(), veryHigh: z.boolean(), reason: text, decidedBy: text, decidedAt: z.string() });
export type Inflation = z.infer<typeof inflationSchema>;
export const groupAccountSchema = z.object({ id: z.string(), number: z.string(), name: z.string(), type: z.number(), place: z.number(), version: z.number() });
export type GroupAccount = z.infer<typeof groupAccountSchema>;
export const accountMatchSchema = z.object({ accountId: z.string(), number: z.string(), name: z.string(), type: z.number(), groupAccountId: text, suggestedId: text });
export type AccountMatch = z.infer<typeof accountMatchSchema>;
export const groupBalanceSchema = z.object({ claimCompany: z.string(), debtCompany: z.string(), currency, claim: z.number(), debt: z.number(), difference: z.number(), waiting: z.number(), waitingAmount: z.number() });
export type GroupBalance = z.infer<typeof groupBalanceSchema>;
export const groupEntrySchema = z.object({ id: z.string(), number: maybeNumber, date: z.string(), reason: z.string(), company: text, total: z.number(), status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text,
  lines: list(z.object({ number: text, label: z.string(), debit: z.number(), credit: z.number() })) });
export type GroupEntry = z.infer<typeof groupEntrySchema>;
/** Lines of the group itself an entry may use, beside its accounts. */
export const groupLines = [{ value: "line:0", label: "Goodwill" }, { value: "line:1", label: "Results of earlier periods" }, { value: "line:3", label: "Translation reserve" }, { value: "line:4", label: "Share of outside owners" }] as const;
const lineNumbers = [0, 1, 3, 4] as const;
/** What the server is told about a chosen account: a group account, or a line of the group. */
export function entryTarget(value: string): { groupAccountId: string } | { line: 0 | 1 | 3 | 4 } {
  const line = value.startsWith("line:") ? lineNumbers.find((item) => `line:${item}` === value) : undefined;
  return line === undefined ? { groupAccountId: value } : { line };
}

// ---- Forms ----
const option = z.object({ value: z.string(), label: z.string() });
const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
const words = (message: string, most: number) => z.string().trim().min(1, message).max(most, `Keep this within ${most} characters`);
export const groupFormSchema = z.object({ name: words("Enter the name of the group", 200), parent: chosen("Choose the parent company"), currency: chosen("Choose the currency of the combined statements"), date: day("Choose the first day of the group") });
export type GroupFormValues = z.infer<typeof groupFormSchema>;
export const groupNameSchema = z.object({ name: words("Enter the name of the group", 200) });
export const addCompanySchema = z.object({ company: chosen("Choose a company") });
/** Combined statements need control, so a share is more than half, or none after a sale. */
export const ownershipFormSchema = z.object({ company: chosen("Choose the company"), date: day("Choose the day"), share: z.number({ message: "Enter the share" }).refine((value) => value === 0 || value > 50 && value <= 100, "Enter more than 50 and at most 100 percent, or 0 for a sale"),
  price: z.number({ message: "Enter the price, or 0" }).min(0, "Enter zero or more"), postInBooks: z.boolean(), reason: words("Say why, for example the agreement", 500) });
export type OwnershipFormValues = z.infer<typeof ownershipFormSchema>;
export const groupRateFormSchema = z.object({ kind: chosen("Choose what the rate is"), currency: chosen("Choose the other currency"), per: z.enum(["group", "other"]), rate: z.number({ message: "Enter the rate" }).refine((value) => value > 0, "The rate must be above zero"),
  date: z.date().nullable(), month: z.string(), source: words("Say where the rate comes from", 200) })
  .refine((value) => value.kind?.value !== "0" || value.date !== null, { path: ["date"], message: "Choose the day" }).refine((value) => value.kind?.value !== "1" || value.month !== "", { path: ["month"], message: "Choose the month" });
export type GroupRateFormValues = z.infer<typeof groupRateFormSchema>;
export const inflationFormSchema = z.object({ currency: chosen("Choose the currency"), year: z.number({ message: "Enter the year" }).int("Enter the year").min(2000, "Enter the year").max(2100, "Enter the year"), veryHigh: z.enum(["no", "yes"]), reason: words("Say what the answer rests on", 500) });
export type InflationFormValues = z.infer<typeof inflationFormSchema>;
export const groupAccountFormSchema = z.object({ number: words("Enter the account number", 20), name: words("Enter the account name", 200), type: chosen("Choose the type"), place: chosen("Choose a place in the statements") });
export type GroupAccountFormValues = z.infer<typeof groupAccountFormSchema>;
const entryLine = z.object({ account: chosen("Choose an account"), side: chosen("Choose the side"), amount: z.number({ message: "Enter the amount" }).refine((value) => value > 0, "Enter an amount above zero") });
export const groupEntryFormSchema = z.object({ date: day("Choose the date"), reason: words("Say what the entry is for", 500), company: option.nullable(), lines: z.array(entryLine).min(2, "An entry needs at least two lines") })
  .refine((value) => Math.abs(groupEntryDifference(value.lines)) < 0.000001, { path: ["lines"], message: "Debits must equal credits" });
export type GroupEntryFormValues = z.infer<typeof groupEntryFormSchema>;
export const sides = [{ value: "0", label: "Debit" }, { value: "1", label: "Credit" }] as const;
export const groupEntryDifference = (lines: readonly { side: { value: string } | null; amount: number }[]) => Number(lines.reduce((sum, line) => sum + (Number.isFinite(line.amount) ? line.side?.value === "1" ? -line.amount : line.amount : 0), 0).toFixed(6));

export const matchLabel = (account: GroupAccount) => `${account.number} ${account.name}`;
/** Only accounts of the same type can belong together. */
export const matchOptions = (accounts: readonly GroupAccount[], type: number) => accounts.filter((item) => item.type === type).map((item) => ({ value: item.id, label: matchLabel(item) }));
export const groupTypes = accountTypes;
/** One unit of the group's currency in the other one, or the other way round, as it was entered. */
export const groupRateText = (rate: GroupRate) => `1 ${currencyName(rate.baseCurrency)} = ${rate.rate.toLocaleString("en-US", { maximumFractionDigits: 10 })} ${currencyName(rate.quoteCurrency)}`;
export const lastMonthEnd = (today = new Date()) => new Date(today.getFullYear(), today.getMonth(), 0);
export const monthStart = (value: string) => localDay(`${value.slice(0, 7)}-01`);
