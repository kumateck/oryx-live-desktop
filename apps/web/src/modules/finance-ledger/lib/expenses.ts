import { z } from "zod";
import { formatMoney } from "@/shared/procurement/price";
import { ledgerKeys as k } from "./ledger";

// The numbers are the server's.
export const expenseKind = { claim: 0, advance: 1, advanceReturn: 2, voucher: 3, topUp: 4, banking: 5, count: 6, bill: 7, prepaidEnd: 8, capitalise: 9, finish: 10 } as const;
export type ExpenseKind = (typeof expenseKind)[keyof typeof expenseKind];
export const expenseStatus = { draft: 0, submitted: 1, approved: 2, rejected: 3, cancelled: 4, reversed: 5 } as const;
export const expenseStatuses = [{ value: 0, label: "Draft" }, { value: 1, label: "Awaiting approval" }, { value: 2, label: "Approved" }, { value: 3, label: "Rejected" }, { value: 4, label: "Taken back" }, { value: 5, label: "Reversed" }] as const;
export const expenseStatusLabel = (status: number) => expenseStatuses.find((item) => item.value === status)?.label ?? "Other";

/** What each kind is called, and the keys that prepare, approve and reject it. */
const kinds: Readonly<Record<ExpenseKind, { label: string; create: string; approve: string; reject: string }>> = {
  0: { label: "Expense claim", create: k.createClaim, approve: k.approveClaim, reject: k.rejectClaim },
  1: { label: "Advance", create: k.createAdvance, approve: k.approveAdvance, reject: k.rejectAdvance },
  2: { label: "Money given back", create: k.createReturn, approve: k.approveReturn, reject: k.rejectReturn },
  3: { label: "Petty cash payment", create: k.createVoucher, approve: k.approveVoucher, reject: k.rejectVoucher },
  4: { label: "Petty cash top-up", create: k.createCashTransfer, approve: k.approveCashTransfer, reject: k.rejectCashTransfer },
  5: { label: "Petty cash to the bank", create: k.createCashTransfer, approve: k.approveCashTransfer, reject: k.rejectCashTransfer },
  6: { label: "Petty cash count", create: k.createCashCount, approve: k.approveCashCount, reject: k.rejectCashCount },
  7: { label: "Service bill", create: k.createBill, approve: k.approveBill, reject: k.rejectBill },
  8: { label: "End of a prepaid cost", create: k.createPrepaidEnd, approve: k.approvePrepaidEnd, reject: k.rejectPrepaidEnd },
  9: { label: "Costs become an asset", create: k.createTreatment, approve: k.approveTreatment, reject: k.rejectTreatment },
  10: { label: "Project ends", create: k.createTreatment, approve: k.approveTreatment, reject: k.rejectTreatment },
};
export const kindInfo = (kind: ExpenseKind) => kinds[kind];

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const flag = z.boolean().nullish().transform((value) => value ?? false);
export const optionSchema = z.object({ id: z.string(), name: text, symbol: text });
export type ExpenseOption = z.infer<typeof optionSchema>;
const kindSchema = z.literal([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
export const receiptSchema = z.object({ id: z.string(), name: z.string(), contentType: text, size: z.number() });
export type Receipt = z.infer<typeof receiptSchema>;
const maybeReceipt = receiptSchema.nullish().transform((value) => value ?? null);
export const documentSchema = z.object({ id: z.string(), kind: kindSchema, number: z.string(), status: z.number(), date: z.string(), title: text, who: text,
  totals: z.object({ currency: optionSchema, amount: z.number() }).array().nullish().transform((value) => value ?? []), createdBy: text, createdById: z.string(), createdAt: z.string(), dueDate: text, paidOn: text, open: maybeNumber,
  settled: z.boolean().nullish().transform((value) => value ?? null) });
export type ExpenseDocument = z.infer<typeof documentSchema>;
const warningSchema = z.object({ key: z.string(), code: z.number(), line: maybeNumber, detail: z.string() });
const lineSchema = z.object({ order: z.number(), date: z.string(), categoryId: z.string(), category: z.string(), projectId: text, project: text, costCentreId: text, costCentre: text, description: text, currency: optionSchema, amount: z.number(), merchant: text, receiptNumber: text, receipt: maybeReceipt, noReceiptReason: text,
  allowanceId: text, allowance: text, allowanceIsTaxed: flag, toDate: text, days: maybeNumber, spreadMonths: maybeNumber, spreadFrom: text, account: text });
export type ExpenseLine = z.infer<typeof lineSchema>;
export const detailSchema = documentSchema.extend({ version: z.number(), ledgerCurrency: optionSchema, employeeId: text, isOwnWork: z.boolean(), isMine: z.boolean(), document: text, serviceMemo: text, boxId: text, box: text, advanceId: text, advance: text,
  prepaidId: text, projectId: text, project: text, account: text, expected: maybeNumber, receipt: maybeReceipt, decidedBy: text, decidedAt: text, decisionReason: text, paidBy: text, warnings: warningSchema.array().nullish().transform((value) => value ?? []),
  acceptedWarnings: z.string().array().nullish().transform((value) => value ?? []), waitReason: text, entry: z.object({ id: z.string(), number: maybeNumber, status: z.number() }).nullish().transform((value) => value ?? null), lines: lineSchema.array().nullish().transform((value) => value ?? []) });
export type ExpenseDetail = z.infer<typeof detailSchema>;

export const expenseTypeSchema = z.object({ id: z.string(), name: z.string(), accountId: z.string(), account: text, itemLimit: maybeNumber, monthLimit: maybeNumber, neverCapitalise: z.boolean(), isClosed: z.boolean(), version: z.number() });
export type ExpenseType = z.infer<typeof expenseTypeSchema>;
export const allowanceSchema = z.object({ id: z.string(), place: z.string(), level: maybeNumber, currency: optionSchema, dailyAmount: z.number(), isTaxed: flag, fromDate: z.string(), status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type Allowance = z.infer<typeof allowanceSchema>;
/** The staff levels of Human Resources, by the server's number. */
export const staffLevels = ["Junior staff", "Senior staff", "Senior management"] as const;
/** The level a person chose, or null for everybody. */
export const chosenLevel = (value: string | undefined) => ([0, 1, 2] as const).find((level) => String(level) === value) ?? null;
/** Who an allowance is for. Without a level it is for everybody whose level has no amount of its own. */
export const levelLabel = (level: number | null) => level === null ? "Everybody" : staffLevels[level] ?? "Other";
/** What one person can claim: for each place the amount of their level, or the one for everybody. */
export const allowancesOf = (all: readonly Allowance[], level: number | null) => all.filter((item) => item.level === level || (item.level === null && !all.some((other) => other.place === item.place && level !== null && other.level === level)));
export const choicesSchema = z.object({ ledgerCurrency: optionSchema, currencies: optionSchema.array(), categories: expenseTypeSchema.array(), allowances: allowanceSchema.array(), projects: optionSchema.array(), costCentres: optionSchema.array().nullish().transform((value) => value ?? []), me: optionSchema.nullish().transform((value) => value ?? null), myLevel: maybeNumber, receiptFrom: z.number(), mostSpreadMonths: z.number() });
export type ExpenseChoices = z.infer<typeof choicesSchema>;
export const expenseAccountSchema = z.object({ id: z.string(), name: z.string(), type: z.number() });
export type ExpenseAccount = z.infer<typeof expenseAccountSchema>;
export const boxSchema = z.object({ id: z.string(), name: z.string(), currency: optionSchema, fixedAmount: z.number(), paymentLimit: maybeNumber, keeperId: z.string(), keeper: text, isClosed: z.boolean(), version: z.number(), inBooks: z.number(), ledger: z.number(), notInBooks: z.number(), inBox: z.number(), lastCount: text });
export type CashBox = z.infer<typeof boxSchema>;
export const prepaidSchema = z.object({ id: z.string(), name: text, supplier: text, documentId: z.string(), document: text, account: text, project: text, firstMonth: z.string(), months: z.number(), total: z.number(), used: z.number(), left: z.number(), isStopped: z.boolean() });
export type PrepaidCost = z.infer<typeof prepaidSchema>;
export const projectSchema = z.object({ id: z.string(), code: z.string(), name: z.string(), rndProjectId: text, rndProject: text, budget: maybeNumber, spentBefore: maybeNumber, capitaliseFrom: text, capitalAccount: text, isClosed: z.boolean(), version: z.number(), cost: z.number(), expensed: z.number(), capital: z.number() });
export type FinanceProject = z.infer<typeof projectSchema>;
export const projectDetailSchema = projectSchema.extend({ byType: z.object({ category: z.string(), account: z.string(), isAsset: z.boolean(), amount: z.number() }).array().nullish().transform((value) => value ?? []) });
export type FinanceProjectDetail = z.infer<typeof projectDetailSchema>;
export const expenseMoveSchema = z.object({ id: z.string(), entryId: z.string(), entryNumber: z.number(), date: z.string(), description: text, account: text, category: text, currencyAmount: z.number(), currency: text, amount: z.number() });
export type ExpenseMove = z.infer<typeof expenseMoveSchema>;
export const balancesSchema = z.object({ asOf: z.string(), currency: optionSchema, agrees: z.boolean(), rows: z.object({ use: z.number(), accounts: text, records: z.number(), byHand: z.number(), ledger: z.number(), waiting: z.number(), agrees: z.boolean() }).array() });
export type ExpenseBalances = z.infer<typeof balancesSchema>;
export const memoSchema = z.object({ id: z.string(), number: text, provider: text, agreed: z.number(), currency: optionSchema.nullish().transform((value) => value ?? null) });

export const moneyText = (amount: number, currency: ExpenseOption) => formatMoney(amount, currency.symbol ?? currency.name);
export const totalsText = (document: Pick<ExpenseDocument, "totals">) => document.totals.map((item) => moneyText(item.amount, item.currency)).join(" + ") || "–";
/** What is left of what was spent before plus the costs in the books. Null when the project has no budget. */
export const budgetLeft = (project: Pick<FinanceProject, "budget" | "spentBefore" | "cost">) => project.budget === null ? null : Number((project.budget - (project.spentBefore ?? 0) - project.cost).toFixed(2));

/** What stands beside the status, when the status alone would leave the reader guessing. */
export function documentNote(item: Pick<ExpenseDocument, "kind" | "status" | "paidOn" | "open" | "settled" | "dueDate">, today: string): string | null {
  if (item.status !== expenseStatus.approved) return null;
  if (item.kind === expenseKind.claim) return item.settled === null ? "Not in the books yet" : item.settled ? "Nothing owed" : "To be paid";
  if (item.kind !== expenseKind.advance) return null;
  if (!item.paidOn) return "To be paid out";
  return item.open === 0 ? "Accounted for" : item.dueDate && item.dueDate.slice(0, 10) < today ? "Late" : item.open === null ? "Not in the books yet" : "Open";
}

export type ExpenseStep = "edit" | "submit" | "withdraw" | "approve" | "reject" | "pay" | "return";
/** The steps a document allows this person, before their keys are looked at. The server checks each again. */
export function documentSteps(item: ExpenseDetail, me: string | undefined): ReadonlySet<ExpenseStep> {
  const made = item.createdById === me; const steps = new Set<ExpenseStep>();
  if (item.status === expenseStatus.draft && made) { steps.add("edit"); steps.add("submit"); steps.add("withdraw"); }
  if (item.status === expenseStatus.submitted) { if (!item.isOwnWork) steps.add("approve"); steps.add("reject"); if (made) steps.add("withdraw"); }
  if (item.kind === expenseKind.advance && item.status === expenseStatus.approved) {
    if (!item.paidOn) { if (!item.isMine) steps.add("pay"); if (made) steps.add("withdraw"); } else if (item.open) steps.add("return");
  }
  return steps;
}
