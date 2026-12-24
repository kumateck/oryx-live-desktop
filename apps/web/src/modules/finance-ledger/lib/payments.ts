import { z } from "zod";
import { chosen, decision } from "./ledger";

// The numbers are the server's.
export const paymentStatus = { proposed: 0, leftOut: 1, approved: 2, sent: 3, paid: 4, notPaid: 5, returned: 6 } as const;
export const paymentStatusLabel = (status: number) => ["Awaiting approval", "Left out", "Approved", "With the bank", "Paid", "Not paid", "Returned"][status] ?? "Other";
export const fileFormats = [{ value: "1", label: "ISO 20022 (pain.001), read by most banks" }, { value: "0", label: "CSV, a plain table" }] as const;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currency = z.object({ id: z.string(), name: text, symbol: text });

export const choiceSchema = z.object({ id: z.string(), partyId: text, party: text, accountName: z.string(), entryId: z.string(), document: text, description: z.string(), date: z.string(), dueDate: z.string(), daysLate: z.number(), currency, open: z.number(), inPayments: z.number(), available: z.number(),
  holdId: text, holdReason: text, notMatched: z.number(), claims: z.number(), blocked: text });
export type PayableChoice = z.infer<typeof choiceSchema>;
export const choiceName = (choice: Pick<PayableChoice, "document" | "description">) => choice.document ?? choice.description;

const amount = z.object({ currency, amount: z.number() });
export const runSummarySchema = z.object({ id: z.string(), number: z.number(), bankAccount: z.string(), payDate: z.string(), method: z.number(), status: z.number(), payments: z.number(), unfinished: z.number(), totals: amount.array(), createdById: z.string(), createdBy: text, createdAt: z.string() });
export type PaymentRunSummary = z.infer<typeof runSummarySchema>;
const item = z.object({ id: z.string(), document: text, description: z.string(), dueDate: text, amount: z.number() });
const payment = z.object({ id: z.string(), number: z.string(), partyId: z.string(), party: z.string(), currency, amount: z.number(), paidTo: text, warning: text, status: z.number(), bankReference: text, paidOn: text, bankAmount: maybeNumber, paidBy: text, paidEntryId: text,
  endReason: text, endedBy: text, returnedOn: text, returnedEntryId: text, items: item.array() });
export type Payment = z.infer<typeof payment>;
export const runSchema = runSummarySchema.extend({ bankAccountId: z.string(), bankCurrency: currency, decidedBy: text, decidedAt: text, decisionReason: text, fileFormat: maybeNumber, accountFileFormat: maybeNumber, fileHash: text, fileMadeAt: text, fileMadeBy: text, lines: payment.array() });
export type PaymentRun = z.infer<typeof runSchema>;
export const runName = (run: { number: number }) => `PAY${String(run.number).padStart(6, "0")}`;
export const runStatusLabel = (run: Pick<PaymentRunSummary, "status" | "unfinished">) => run.status === decision.waiting ? "Awaiting approval" : run.status === decision.rejected ? "Rejected" : run.unfinished ? "Approved" : "Finished";
export const withStatus = (run: PaymentRun, status: number) => run.lines.filter((line) => line.status === status);

export const holdSchema = z.object({ id: z.string(), partyId: z.string(), party: z.string(), document: text, isWholeSupplier: z.boolean(), reason: z.string(), createdBy: text, createdAt: z.string(), releasedBy: text, releasedAt: text, releaseReason: text });
export type PaymentHold = z.infer<typeof holdSchema>;
export const paymentFileSchema = z.object({ fileName: z.string(), content: z.string(), hash: z.string() });
export const fileCheckSchema = z.object({ same: z.boolean() });

export const receiptSchema = z.object({ id: z.string(), date: z.string(), partyId: z.string(), party: z.string(), bankAccount: z.string(), currency, method: z.number(), amount: z.number(), reference: text, entryId: z.string(), entryNumber: z.number(), createdBy: text, returnedOn: text, returnReason: text });
export type Receipt = z.infer<typeof receiptSchema>;
export const transferSchema = z.object({ id: z.string(), from: z.string(), to: z.string(), sentOn: z.string(), sentAmount: z.number(), sentCurrency: currency, receivedOn: z.string(), receivedAmount: z.number(), receivedCurrency: currency, reference: text, sentEntryId: z.string(), receivedEntryId: z.string(), createdBy: text });
export type Transfer = z.infer<typeof transferSchema>;

/** Totals of the chosen amounts by currency, in the order they were first chosen. */
export function totalsOf(parts: readonly { currency: PayableChoice["currency"]; amount: number }[]) {
  const totals = new Map<string, { currency: PayableChoice["currency"]; amount: number }>();
  for (const { currency: own, amount: value } of parts) { const known = totals.get(own.id); totals.set(own.id, { currency: own, amount: Number(((known?.amount ?? 0) + value).toFixed(6)) }); }
  return [...totals.values()];
}
/** Why the chosen bills cannot be sent for approval yet, or null. The server checks them again. */
export function choiceProblem(parts: readonly { choice: PayableChoice; amount: number }[]): string | null {
  if (!parts.length) return "Choose at least one bill to pay.";
  for (const { choice, amount: value } of parts) {
    if (!(value > 0)) return `Enter an amount above zero for ${choiceName(choice)}.`;
    if (value > choice.available) return `${choiceName(choice)} has less than that left to pay.`;
  }
  return null;
}

const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
const words = (message: string, most: number) => z.string().trim().min(1, message).max(most, `Keep this within ${most} characters`);
const reference = z.string().trim().max(100, "Keep this within 100 characters");
const above = (message: string) => z.number({ message }).refine((value) => value > 0, "The amount must be above zero");
export const runFormSchema = z.object({ bank: chosen("Choose the bank account to pay from"), method: chosen("Choose how to pay"), payDate: day("Choose the day to pay"), dueTo: day("Choose the last due date to show") });
export type RunFormValues = z.infer<typeof runFormSchema>;
export const formatFormSchema = z.object({ format: chosen("Choose the format your bank reads") });
export type FormatFormValues = z.infer<typeof formatFormSchema>;
export const checkFormSchema = z.object({ file: z.instanceof(File).nullable().refine((value): boolean => value !== null, "Choose the file") });
export type CheckFormValues = z.infer<typeof checkFormSchema>;
export const paidFormSchema = (otherCurrency: boolean) => z.object({ date: day("Choose the day the bank paid"), reference, bankAmount: z.number().nullable().refine((value) => !otherCurrency || (value !== null && value > 0), "Enter what left the bank account") });
export type PaidFormValues = z.infer<ReturnType<typeof paidFormSchema>>;
export const returnFormSchema = z.object({ date: day("Choose the day it came back"), reason: words("Give the reason", 500) });
export type ReturnFormValues = z.infer<typeof returnFormSchema>;
export const receiptFormSchema = z.object({ bank: chosen("Choose the bank account"), party: chosen("Choose the customer"), date: day("Choose the day it came in"), method: chosen("Choose how it was paid"), amount: above("Enter the amount"), reference: words("Enter the reference, such as what the bank shows", 100) });
export type ReceiptFormValues = z.infer<typeof receiptFormSchema>;
export const transferFormSchema = z.object({ from: chosen("Choose the account it left"), to: chosen("Choose the account it reached"), sentOn: day("Choose the day it left"), sentAmount: above("Enter what left"), receivedOn: day("Choose the day it arrived"), receivedAmount: above("Enter what arrived"), reference })
  .refine((value) => !value.from || value.from.value !== value.to?.value, { path: ["to"], message: "Choose another account" })
  .refine((value) => !value.sentOn || !value.receivedOn || value.receivedOn >= value.sentOn, { path: ["receivedOn"], message: "It cannot arrive before it left" });
export type TransferFormValues = z.infer<typeof transferFormSchema>;
