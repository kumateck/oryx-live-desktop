import { z } from "zod";
import { chosen, dateText, ledgerRoot, localDay } from "./ledger";

// The numbers are the server's.
export const deliveryAction = { off: 0, warn: 1, stop: 2 } as const;
export const deliveryActions = [{ value: "0", label: "Nothing" }, { value: "1", label: "Warn, and let the goods leave" }, { value: "2", label: "Stop, until finance releases the customer" }] as const;
export const deliveryActionLabel = (action: number) => deliveryActions[action]?.label ?? "Other";
const outcomes = ["Left with a warning", "Stopped", "Left with a release", "Left, not worked out"] as const;
export const outcomeOptions = outcomes.map((label, value) => ({ value: String(value), label }));
export const outcomeLabel = (outcome: number) => outcomes[outcome] ?? "Other";
export const reminderStatus = { prepared: 0, sent: 1, cancelled: 2 } as const;
const reminderStates = ["Not sent yet", "Sent", "Cancelled"] as const;
export const reminderStatusLabel = (status: number) => reminderStates[status] ?? "Other";
export const promiseState = { open: 0, kept: 1, partKept: 2, broken: 3, cancelled: 4 } as const;
const promises = ["Promised", "Kept", "Partly kept", "Broken", "Cancelled"] as const;
export const promiseLabel = (state: number) => promises[state] ?? "Other";
const disputeOutcomes = ["The customer pays", "A credit is given", "Shared", "The customer withdrew it"] as const;
export const disputeOutcomeOptions = disputeOutcomes.map((label, value) => ({ value: String(value), label }));
export const disputeOutcomeLabel = (outcome: number | null) => outcome === null ? "–" : disputeOutcomes[outcome] ?? "Other";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const maybeCurrency = currency.nullish().transform((value) => value ?? null);
const entryLink = z.object({ id: z.string(), number: maybeNumber, status: z.number() }).nullish().transform((value) => value ?? null);
const ages = { notDue: z.number(), days1To30: z.number(), days31To60: z.number(), days61To90: z.number(), over90: z.number() };
const ageing = { ...ages, unmatched: z.number(), total: z.number() };
/** Who asked for it, and who decided it. */
const asked = { id: z.string(), status: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string(), decidedBy: text, decidedAt: text, decisionReason: text };

// ---- Credit ----

export const exposureSchema = z.object({ currency, openItems: z.number(), delivered: z.number(), orders: z.number(), total: z.number(), limit: maybeNumber, daysLate: z.number(), onHold: z.boolean(), reasons: z.string().array(), releasedUntil: text });
export const creditCustomerSchema = z.object({ partyId: text, customerId: text, name: z.string(), exposure: exposureSchema, limitWaits: z.boolean() }).transform((row) => ({ ...row, id: row.partyId ?? row.customerId ?? row.name }));
export type CreditCustomer = z.infer<typeof creditCustomerSchema>;
export const creditLimitSchema = z.object({ ...asked, partyId: z.string(), customer: z.string(), fromDate: z.string(), amount: maybeNumber, currency, reason: z.string(), inUse: z.boolean() });
export type CreditLimit = z.infer<typeof creditLimitSchema>;
export const creditReleaseSchema = z.object({ ...asked, partyId: z.string(), customer: z.string(), untilDate: z.string(), upTo: maybeNumber, currency: maybeCurrency, reason: z.string(), endedAt: text, endedBy: text, endReason: text, inUse: z.boolean(), ownMayApprove: z.boolean() });
export type CreditRelease = z.infer<typeof creditReleaseSchema>;
export const creditCheckSchema = z.object({ id: z.string(), customer: z.string(), document: text, checkedAt: z.string(), outcome: z.number(), detail: text });
export type CreditCheck = z.infer<typeof creditCheckSchema>;
const rule = { fromDate: z.string(), action: z.number(), lateDays: z.number(), countDelivered: z.boolean(), countOrders: z.boolean(), needsLimit: z.boolean(), disputedOutOfHolds: z.boolean(), disputedOutOfReminders: z.boolean() };
const ruleRowSchema = z.object({ ...asked, ...rule, reason: text });
export type CreditRule = z.infer<typeof ruleRowSchema>;
export const creditRulesSchema = z.object({ now: z.object({ ...rule, reason: text }), history: ruleRowSchema.array() });
export type CreditRuleChoice = z.infer<typeof creditRulesSchema>["now"];
export const deliveryCreditSchema = z.object({ action: z.number(), detail: text });

/** Each choice of the rule in plain words. */
export const ruleRows = (row: CreditRuleChoice) => [
  { label: "When goods leave for a customer on hold", value: deliveryActionLabel(row.action) },
  { label: "On hold when an invoice is late by more than", value: `${row.lateDays} ${row.lateDays === 1 ? "day" : "days"}` },
  { label: "Counts towards the limit", value: ["Open items", ...(row.countDelivered ? ["goods delivered and not invoiced"] : []), ...(row.countOrders ? ["approved orders"] : [])].join(", ") },
  { label: "A customer without a limit", value: row.needsLimit ? "Is on hold" : "Is not on hold for that" },
  { label: "Disputed amounts and holds", value: row.disputedOutOfHolds ? "Left out" : "Count" },
  { label: "Disputed amounts and reminders", value: row.disputedOutOfReminders ? "Left out" : "Asked for too" },
];

// ---- Collections ----

export const collectionRowSchema = z.object({ partyId: z.string(), name: z.string(), late: z.number(), disputed: z.number(), daysLate: z.number(), lastReminderOn: text, lastReminderLevel: maybeNumber, nextLevel: maybeNumber, reminderWaits: z.boolean(), promise: maybeNumber, promisedOn: text, nextOn: text, ...ageing });
export type CollectionRow = z.infer<typeof collectionRowSchema>;
export const collectionsSchema = z.object({ asOf: z.string(), currency, rows: collectionRowSchema.array(), total: z.object(ageing) });
export const noteSchema = z.object({ id: z.string(), date: z.string(), contact: text, text: z.string(), nextOn: text, promisedAmount: maybeNumber, currency: maybeCurrency, promisedOn: text, received: z.number(), state: maybeNumber, createdBy: text, createdAt: z.string(), cancelReason: text });
export type CollectionNote = z.infer<typeof noteSchema>;
export const reminderLevelSchema = z.object({ id: z.string(), level: z.number(), name: z.string(), daysLate: z.number(), subject: z.string(), body: z.string(), inUse: z.boolean(), version: z.number(), updatedBy: text, updatedAt: z.string() });
export type ReminderLevel = z.infer<typeof reminderLevelSchema>;
const reminderItem = z.object({ entryLineId: z.string(), document: text, dueDate: z.string(), daysLate: z.number(), currency: text, open: z.number(), disputed: z.number() });
export const reminderSchema = z.object({ id: z.string(), partyId: z.string(), customer: z.string(), level: z.number(), levelName: z.string(), date: z.string(), subject: z.string(), body: z.string(), items: reminderItem.array(), status: z.number(), createdBy: text, createdAt: z.string(), sentOn: text, sentHow: text, closedBy: text, cancelReason: text });
export type Reminder = z.infer<typeof reminderSchema>;
export const reminderDraftSchema = z.object({ level: z.number(), levelName: z.string(), subject: z.string(), body: z.string(), items: reminderItem.array() });
export type ReminderDraft = z.infer<typeof reminderDraftSchema>;
const statementPart = z.object({ currency, opening: z.number(), charged: z.number(), paid: z.number(), closing: z.number(), ...ageing,
  lines: z.object({ date: z.string(), document: text, description: text, dueDate: text, charged: z.number(), paid: z.number(), balance: z.number() }).array() });
export const customerStatementSchema = z.object({ company: z.string(), customer: z.string(), from: z.string(), to: z.string(), parts: statementPart.array() });
export type CustomerStatement = z.infer<typeof customerStatementSchema>;
export type StatementPart = CustomerStatement["parts"][number];
export const customerPath = (party: string, company: string) => `${ledgerRoot}/collections/${encodeURIComponent(party)}?company=${encodeURIComponent(company)}`;
export const customerStatementPath = (party: string, name: string, company: string) => `${ledgerRoot}/customer-statements?${new URLSearchParams({ company, party, name }).toString()}`;

// ---- Disputes ----

export const disputeSchema = z.object({ id: z.string(), partyId: z.string(), customer: z.string(), document: text, amount: z.number(), open: z.number(), currency, openedOn: z.string(), reason: z.string(), ownerId: z.string(), owner: text, status: z.number(), version: z.number(), createdBy: text, outcome: maybeNumber, outcomeText: text, settledOn: text, settledBy: text });
export type Dispute = z.infer<typeof disputeSchema>;
export const disputesSchema = z.object({ rows: disputeSchema.array(), people: z.object({ id: z.string(), name: text }).array() });
export type DisputePeople = z.infer<typeof disputesSchema>["people"];

// ---- Losses ----

const percents = { notDue: z.number(), days1To30: z.number(), days31To60: z.number(), days61To90: z.number(), over90: z.number() };
export const lossRatesSchema = z.object({ ...asked, ...percents, fromDate: z.string(), basis: z.string(), inUse: z.boolean() });
export type LossRates = z.infer<typeof lossRatesSchema>;
export const lossRowSchema = z.object({ partyId: text, name: z.string(), ...ages, byRates: z.number(), assessed: maybeNumber, reason: text });
export type LossRow = z.infer<typeof lossRowSchema>;
export const lossDraftSchema = z.object({ date: z.string(), currency, rates: z.object(percents), rows: lossRowSchema.array(), needed: z.number(), held: z.number() });
export type LossDraft = z.infer<typeof lossDraftSchema>;
export const lossRunSchema = z.object({ ...asked, date: z.string(), currency, needed: z.number(), held: z.number(), rows: lossRowSchema.array(), entry: entryLink, waitReason: text });
export type LossRun = z.infer<typeof lossRunSchema>;
export const writeOffSchema = z.object({ ...asked, partyId: z.string(), customer: z.string(), document: z.string(), amount: z.number(), currency, date: z.string(), reason: z.string(), recovered: z.number(), entry: entryLink, waitReason: text });
export type WriteOff = z.infer<typeof writeOffSchema>;
export const recoverySchema = z.object({ ...asked, writeOffId: z.string(), customer: z.string(), document: z.string(), amount: z.number(), currency, date: z.string(), reason: z.string(), entry: entryLink, waitReason: text });
export type Recovery = z.infer<typeof recoverySchema>;
export const lossBands = [["notDue", "Not due"], ["days1To30", "1–30 days"], ["days31To60", "31–60 days"], ["days61To90", "61–90 days"], ["over90", "Over 90 days"]] as const;
export const owedBy = (row: LossRow) => lossBands.reduce((sum, [name]) => sum + row[name], 0);
export const lossOf = (row: LossRow) => row.assessed ?? row.byRates;
/** The last day of the month before today: the month that is closed next. */
export const lastMonthEnd = (today = new Date()) => new Date(today.getFullYear(), today.getMonth(), 0);
export const isMonthEnd = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1).getDate() === 1;
/** Approved, and ORYX has not written its entry yet. */
export const beingPosted = (row: { status: number; entry: object | null; waitReason: string | null; needed?: number; held?: number }) => row.status === 1 && !row.entry && !row.waitReason && (row.needed === undefined || row.needed !== row.held);

// ---- Forms ----

const words = (empty: string, most: number) => z.string().trim().min(1, empty).max(most, `Keep this within ${most} characters`);
const day = (empty: string) => z.date({ message: empty }).nullable().refine((value): boolean => value !== null, empty);
const cents = (value: number) => Math.abs(Math.round(value * 100) - value * 100) < 1e-6;
const amount = z.number({ message: "Enter the amount" }).positive("Enter an amount above zero").refine(cents, "Use at most 2 decimals");
const option = z.object({ value: z.string(), label: z.string() });

export const limitFormSchema = z.object({ noLimit: z.boolean(), amount: z.number({ message: "Enter the limit" }).min(0, "Enter zero or more").refine(cents, "Use at most 2 decimals").nullable(), currency: chosen("Choose the currency"), fromDate: day("Choose the first day"), reason: words("Give the reason", 500) })
  .refine((value) => value.noLimit || value.amount !== null, { path: ["amount"], message: "Enter the limit" });
export type LimitFormValues = z.infer<typeof limitFormSchema>;
export const releaseFormSchema = z.object({ untilDate: day("Choose the last day"), upTo: z.number().positive("Enter an amount above zero").refine(cents, "Use at most 2 decimals").nullable(), currency: option.nullable(), reason: words("Give the reason", 500) })
  .refine((value) => value.upTo === null || value.currency !== null, { path: ["currency"], message: "Choose the currency" });
export type ReleaseFormValues = z.infer<typeof releaseFormSchema>;
export const ruleFormSchema = z.object({ fromDate: day("Choose the first day"), action: chosen("Choose what happens"), lateDays: z.number({ message: "Enter the days" }).int("Enter whole days").min(0, "Enter 0 to 365").max(365, "Enter 0 to 365"),
  countDelivered: z.boolean(), countOrders: z.boolean(), needsLimit: z.boolean(), disputedOutOfHolds: z.boolean(), disputedOutOfReminders: z.boolean(), reason: words("Give the reason", 500) });
export type RuleFormValues = z.infer<typeof ruleFormSchema>;
export const noteFormSchema = z.object({ promise: z.boolean(), date: day("Choose the day"), contact: z.string().trim().max(200, "Keep this within 200 characters"), text: words("Write what was said", 2000), nextOn: z.date().nullable(), amount: amount.nullable(), currency: option.nullable(), promisedOn: z.date().nullable() })
  .refine((value) => !value.promise || value.amount !== null, { path: ["amount"], message: "Enter the amount" }).refine((value) => !value.promise || value.currency !== null, { path: ["currency"], message: "Choose the currency" })
  .refine((value) => !value.promise || value.promisedOn !== null, { path: ["promisedOn"], message: "Choose the day" });
export type NoteFormValues = z.infer<typeof noteFormSchema>;
export const reminderFormSchema = z.object({ subject: words("Enter the subject", 200), body: words("Enter the text", 8000) });
export type ReminderFormValues = z.infer<typeof reminderFormSchema>;
export const sentFormSchema = z.object({ sentOn: day("Choose the day"), sentHow: words("Say how and to whom it was sent", 200) });
export type SentFormValues = z.infer<typeof sentFormSchema>;
export const levelFormSchema = z.object({ level: z.number({ message: "Enter the level" }).int("Enter a whole number").min(1, "Enter 1 to 9").max(9, "Enter 1 to 9"), name: words("Enter the name", 100), daysLate: z.number({ message: "Enter the days" }).int("Enter whole days").min(0, "Enter 0 to 365").max(365, "Enter 0 to 365"),
  subject: words("Enter the subject", 200), body: words("Enter the text", 4000), inUse: z.boolean() });
export type LevelFormValues = z.infer<typeof levelFormSchema>;
export const disputeFormSchema = z.object({ amount, openedOn: day("Choose the day"), owner: chosen("Choose who looks after it"), reason: words("Give the reason", 1000) });
export type DisputeFormValues = z.infer<typeof disputeFormSchema>;
export const ownerFormSchema = z.object({ owner: chosen("Choose who looks after it") });
export type OwnerFormValues = z.infer<typeof ownerFormSchema>;
export const settleFormSchema = z.object({ outcome: chosen("Choose how it ended"), settledOn: day("Choose the day"), text: words("Say what was agreed", 1000) });
export type SettleFormValues = z.infer<typeof settleFormSchema>;
const percent = z.number({ message: "Enter the rate" }).min(0, "Enter 0 to 100").max(100, "Enter 0 to 100");
export const ratesFormSchema = z.object({ fromDate: day("Choose the first day"), notDue: percent, days1To30: percent, days31To60: percent, days61To90: percent, over90: percent, basis: words("Say where the rates come from", 1000) })
  .superRefine((value, context) => lossBands.slice(1).forEach(([name], index) => { const before = lossBands[index]?.[0]; if (before && value[name] < value[before]) context.addIssue({ code: "custom", path: [name], message: "An older amount cannot have a lower rate" }); }));
export type RatesFormValues = z.infer<typeof ratesFormSchema>;
export const lossFormSchema = z.object({ date: day("Choose the last day of the month").refine((value) => value === null || isMonthEnd(value), "Choose the last day of a month"),
  assessed: z.object({ customer: chosen("Choose the customer"), amount: z.number({ message: "Enter the amount" }).min(0, "Enter zero or more").refine(cents, "Use at most 2 decimals"), reason: words("Say why", 500) }).array() })
  .superRefine((value, context) => value.assessed.forEach((row, index) => { if (row.customer && value.assessed.findIndex((other) => other.customer?.value === row.customer?.value) !== index) context.addIssue({ code: "custom", path: ["assessed", index, "customer"], message: "This customer is listed already" }); }));
export type LossFormValues = z.infer<typeof lossFormSchema>;
export const writeOffFormSchema = z.object({ amount, date: day("Choose the day"), reason: words("Give the reason", 500) });
export type WriteOffFormValues = z.infer<typeof writeOffFormSchema>;

/** Today, or the last day of the books when that is earlier. */
export const todayText = () => dateText(new Date());
export const daysAgo = (days: number, from = new Date()) => { const value = localDay(dateText(from)); value.setDate(value.getDate() - days); return value; };
