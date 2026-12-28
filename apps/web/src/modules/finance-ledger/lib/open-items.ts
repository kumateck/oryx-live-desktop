import { z } from "zod";
import { dateText, dayInBooks, ledgerKeys, type LedgerCompany } from "./ledger";
import { addressDay } from "./statements";

/** Whose items a tab shows, in the order of the tabs, with the key that opens it. Claims are what suppliers owe back. */
export const itemViews = [
  { view: "customers", label: "Customers", who: "Customer", key: ledgerKeys.viewReceivables, owed: "What customers owe", document: "Invoice", documents: "invoices" },
  { view: "suppliers", label: "Suppliers", who: "Supplier", key: ledgerKeys.viewPayables, owed: "What suppliers and other creditors are owed", document: "Bill", documents: "bills" },
  { view: "claims", label: "Claims on suppliers", who: "Supplier", key: ledgerKeys.viewPayables, owed: "What suppliers owe back", document: "Claim", documents: "claims" },
] as const;
/** What payrolls left to pay, and what staff borrowed. One key opens both. */
export const payrollViews = [
  { view: "payroll", label: "Owed from payrolls", who: "Who is owed", key: ledgerKeys.viewPayrollDebts, owed: "What is owed to staff and to each body", document: "Payroll", documents: "payrolls" },
  { view: "loans", label: "Loans to staff", who: "Who owes", key: ledgerKeys.viewPayrollDebts, owed: "What staff owe on loans", document: "Loan", documents: "loans" },
] as const;
export type ItemView = (typeof itemViews | typeof payrollViews)[number];
/** Items that carry no name stand under this in the address. */
export const notNamed = "none";
export interface ItemChoice { view: ItemView; asOf: string; party: string | null; settledToo: boolean }

/** The first tab this person may open when the address names none, or one they may not open. */
export function readItemChoice(params: URLSearchParams, company: LedgerCompany, may: (key: string) => boolean, today = new Date(), views: readonly ItemView[] = itemViews): ItemChoice {
  const open = views.filter((item) => may(item.key));
  const view = open.find((item) => item.view === params.get("view")) ?? open[0] ?? views[0] ?? itemViews[0];
  return { view, asOf: addressDay(params.get("asOf")) ?? dateText(dayInBooks(company, today)), party: params.get("party"), settledToo: params.get("settled") === "yes" };
}
export const itemParams = (choice: ItemChoice, company: string) => new URLSearchParams({ company, view: choice.view.view, asOf: choice.asOf, ...(choice.party ? { party: choice.party } : {}), ...(choice.settledToo ? { settled: "yes" } : {}) });

const text = z.string().nullish().transform((value) => value?.trim() || null);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const amounts = { notDue: z.number(), days1To30: z.number(), days31To60: z.number(), days61To90: z.number(), over90: z.number(), unmatched: z.number(), total: z.number() };
export const ageingColumns = [["notDue", "Not due"], ["days1To30", "1–30 days"], ["days31To60", "31–60 days"], ["days61To90", "61–90 days"], ["over90", "Over 90 days"], ["unmatched", "Not matched yet"], ["total", "Total"]] as const;
export const ageingSchema = z.object({ rows: z.object({ partyId: text, name: z.string(), ...amounts }).array(), total: z.object(amounts), agrees: z.boolean(),
  controls: z.object({ accountId: z.string(), number: z.string(), name: z.string(), items: z.number(), ledger: z.number() }).array() });
export type Ageing = z.infer<typeof ageingSchema>;

export const openItemSchema = z.object({ id: z.string(), entryId: z.string(), entryNumber: z.number(), accountName: z.string(), partyId: text, party: text, date: z.string(), dueDate: text, daysLate: z.number(), document: text, description: z.string(),
  isDocument: z.boolean(), currency, currencyAmount: z.number(), currencyOpen: z.number(), amount: z.number(), open: z.number() });
export type OpenItem = z.infer<typeof openItemSchema>;
export const itemName = (item: { document: string | null; entryNumber: number }) => item.document ?? `Entry ${item.entryNumber}`;

export const itemMatchSchema = z.object({ id: z.string(), date: z.string(), currencyAmount: z.number(), isUndo: z.boolean(), isUndone: z.boolean(), canUndo: z.boolean(), automatic: z.boolean(), reason: text, createdBy: text, createdAt: z.string(),
  with: z.object({ entryId: z.string(), entryNumber: z.number(), document: text, description: z.string() }).array() });
export type ItemMatch = z.infer<typeof itemMatchSchema>;
export const matchPreviewSchema = z.object({ exchangeGain: z.number(), earliestDate: z.string() });

/** The most decimals the server keeps for an amount, so adding does not leave a stray last digit. */
const exact = (amount: number) => Number(amount.toFixed(10));
export interface MatchPart { item: OpenItem; amount: number }
/** What the chosen amounts come to on the item they are matched with; null when a currency differs and the person must say. */
export const sameCurrencyTotal = (item: OpenItem, parts: readonly MatchPart[]) => parts.some((part) => part.item.currency.id !== item.currency.id) ? null : exact(parts.reduce((sum, part) => sum + part.amount, 0));
/** What to offer for the next item: all that is open, but in one currency no more than the first item has left. */
export function amountToOffer(item: OpenItem, next: OpenItem, parts: readonly MatchPart[]): number {
  const used = sameCurrencyTotal(item, parts);
  if (next.currency.id !== item.currency.id || used === null) return next.currencyOpen;
  return Math.max(0, Math.min(next.currencyOpen, exact(item.currencyOpen - used)));
}
/** Why the chosen amounts cannot be matched yet, or null. The server checks them again. */
export function matchProblem(item: OpenItem, own: number | null, parts: readonly MatchPart[]): string | null {
  if (!parts.length) return "Choose what to match it with.";
  for (const part of parts) {
    if (!(part.amount > 0)) return `Enter an amount above zero for ${itemName(part.item)}.`;
    if (part.amount > part.item.currencyOpen) return `${itemName(part.item)} has less than that open.`;
  }
  if (own === null || !(own > 0)) return `Enter how much of ${itemName(item)} this is.`;
  return own > item.currencyOpen ? `${itemName(item)} has less than that open.` : null;
}

export const partySchema = z.object({ id: z.string(), name: z.string(), paymentDays: z.number(), version: z.number() });
export type LedgerParty = z.infer<typeof partySchema>;
export const partyFormSchema = z.object({ name: z.string().trim().min(1, "Enter the name").max(200, "Keep this within 200 characters"),
  paymentDays: z.number({ message: "Enter the days, or 0" }).int("Enter whole days").min(0, "Enter 0 or more").max(365, "At most 365 days") });
export type PartyFormValues = z.infer<typeof partyFormSchema>;
