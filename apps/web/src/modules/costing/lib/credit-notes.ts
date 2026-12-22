import { z } from "zod";
import { signersField } from "@/shared/reviews/document-signers";

export const creditNoteKeys = {
  view: "CanViewCreditNotes", create: "CanCreateCreditNote", approve: "CanApproveCreditNote", reject: "CanRejectCreditNote", cancel: "CanCancelCreditNote",
} as const;
export const creditNotesPath = "/finance/costing/credit-notes";
export const newCreditNotePath = `${creditNotesPath}/new`;
export const creditNotePath = (id: string) => `${creditNotesPath}/${encodeURIComponent(id)}`;

// The numbers are the server's.
export const creditNoteStatus = { awaitingApproval: 0, approved: 1, rejected: 2, cancelled: 3 } as const;
export type CreditNoteStatus = (typeof creditNoteStatus)[keyof typeof creditNoteStatus];
export const statusViews = [
  { view: "all", label: "All", status: null }, { view: "waiting", label: "Awaiting approval", status: creditNoteStatus.awaitingApproval },
  { view: "approved", label: "Approved", status: creditNoteStatus.approved }, { view: "rejected", label: "Rejected", status: creditNoteStatus.rejected },
  { view: "cancelled", label: "Cancelled", status: creditNoteStatus.cancelled },
] as const;
export const creditNoteStatusLabel = (status: number) => statusViews.find((item) => item.status === status)?.label ?? "Unknown";
export const salesReturn = 0;
export const rework = 1;
export type ReturnType = typeof salesReturn | typeof rework;
export const typeLabel = (type: number) => type === rework ? "Re-work" : "Sales return";
export const packs = 0;
export const bottles = 1;
export type ReturnUnit = typeof packs | typeof bottles;
export const unitLabel = (unit: number) => unit === bottles ? "Bottles" : "Packs";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
export const soldBatchSchema = z.object({
  packingListId: z.string(), transferNoteId: z.string(), batchNumber: text, productName: text, packingStyle: text, invoiceNumber: text, invoicedAt: text,
  unitPrice: maybeNumber, currency: text, soldPacks: z.number(), creditedPacks: z.number(),
});
export const creditNoteSummarySchema = z.object({
  id: z.string(), number: text, customerName: text, waybillNumbers: text, status: z.number(), currency: text,
  totalQuantity: z.number(), totalAmount: z.number(), createdAt: z.string(), createdBy: text, approvedAt: text, version: z.number(),
});
const lineSchema = z.object({
  id: z.string(), type: z.number(), unit: z.number(), productId: z.string(), productPackingId: text, batchNumber: text, productName: text, packingStyle: text,
  invoiceNumber: text, invoicedAt: text, quantity: z.number(), unitPrice: z.number(), amount: z.number(),
});
export const creditNoteDetailSchema = creditNoteSummarySchema.extend({
  customerAddress: text, rejectedAt: text, rejectionReason: text, cancelledAt: text, cancellationReason: text, lines: z.array(lineSchema), signers: signersField,
});
export type SoldBatch = z.infer<typeof soldBatchSchema>;
export type CreditNoteSummary = z.infer<typeof creditNoteSummarySchema>;
export type CreditNoteDetail = z.infer<typeof creditNoteDetailSchema>;
export type CreditNoteLine = CreditNoteDetail["lines"][number];

export interface PrintedLine extends CreditNoteLine { batches: string[] }
/** The client's note prints one row for the batches of the same product, style, invoice, price and type of return. */
export function printedLines(lines: readonly CreditNoteLine[]): PrintedLine[] {
  const rows = new Map<string, PrintedLine>();
  for (const line of lines) {
    const key = [line.productId, line.productPackingId, line.type, line.unit, line.invoiceNumber, line.invoicedAt, line.unitPrice].join("|");
    const row = rows.get(key);
    const batch = line.batchNumber ?? "–";
    if (!row) { rows.set(key, { ...line, batches: [batch] }); continue; }
    if (!row.batches.includes(batch)) row.batches.push(batch);
    row.quantity += line.quantity; row.amount += line.amount;
  }
  return [...rows.values()];
}

export const batchKey = (batch: Pick<SoldBatch, "packingListId" | "transferNoteId">) => `${batch.packingListId}|${batch.transferNoteId}`;
export const packsLeft = (batch: SoldBatch) => Math.max(0, batch.soldPacks - batch.creditedPacks);
/** What a line credits: the invoice price for goods sold back, nothing for goods sent back to be re-worked. */
export const creditOf = (batch: SoldBatch, type: string, quantity: number | null) => type === String(rework) ? 0 : Math.round((batch.unitPrice ?? 0) * (quantity ?? 0) * 100) / 100;
/** An invoice price with every decimal it was charged with, and at least the cents. */
export const priceText = (price: number | null, currency?: string | null) => price === null ? "–"
  : `${currency ? `${currency} ` : ""}${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 10 })}`;

const option = z.object({ value: z.string().min(1), label: z.string() });
const formLine = z.object({ batch: z.custom<SoldBatch>((value) => soldBatchSchema.safeParse(value).success), type: z.enum([String(salesReturn), String(rework)]), unit: z.enum([String(packs), String(bottles)]), quantity: z.number().nullable() });
/** The same rules as the server, so a mistake is shown on its own line before anything is sent. */
export const creditNoteFormSchema = z.object({
  customer: option.nullable().refine((value): boolean => Boolean(value), "Choose the customer"),
  waybillNumbers: z.string().trim().min(1, "Enter the number of the waybill the goods came back on").max(200, "Keep this within 200 characters"),
  lines: z.array(formLine).min(1, "Add at least one returned batch"),
}).superRefine((value, context) => {
  const refuse = (index: number, field: "quantity" | "type", message: string) => context.addIssue({ code: "custom", path: ["lines", index, field], message });
  const currency = value.lines.find((line) => line.type === String(salesReturn) && line.batch.currency)?.batch.currency;
  value.lines.forEach((line, index) => {
    const same = value.lines.filter((other) => batchKey(other.batch) === batchKey(line.batch));
    if (!line.quantity || line.quantity <= 0 || !Number.isInteger(line.quantity)) refuse(index, "quantity", "Enter whole packs");
    else if (same.reduce((sum, other) => sum + (other.quantity ?? 0), 0) > packsLeft(line.batch)) refuse(index, "quantity", `Only ${packsLeft(line.batch)} can come back`);
    if (same.some((other) => other !== line && other.type === line.type)) refuse(index, "type", "This batch is already listed with this type");
    else if (line.type === String(salesReturn) && line.batch.unitPrice === null) refuse(index, "type", "No invoice price was found, so it can only come back for re-work");
    else if (line.type === String(salesReturn) && line.batch.currency !== currency) refuse(index, "type", "Put invoices in another currency on their own credit note");
  });
});
export type CreditNoteFormValues = z.infer<typeof creditNoteFormSchema>;
export type CreditNoteFormLine = CreditNoteFormValues["lines"][number];
