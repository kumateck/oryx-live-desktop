import { z } from "zod";
import { documentSignersSchema } from "@/shared/reviews/document-signers";
import { costingPath } from "./costing";

/** Costing tabs 1 and 2 of the Final Finished Goods Processes document. */
export const commercialKeys = {
  view: "CanViewCommercialTransactions", create: "CanCreateCommercialTransaction", cancel: "CanCancelCommercialTransaction",
  // The PFI, invoice and customer PO steps use the keys of the same tasks on the earlier proforma flow.
  generatePfi: "CanGenerateProformaInvoice", generateInvoice: "CanCreateInvoice", sendPfi: "CanSendProformaInvoice",
  viewPfi: "CanViewProformaInvoice", viewInvoice: "CanViewInvoice", recordPo: "CanVerifyFinishedGoodsCustomerPo",
  approve: "CanApproveCommercialTransaction", reject: "CanRejectCommercialTransaction",
} as const;
export const pendingPath = `${costingPath}/pending`;
export const transactionsPath = `${costingPath}/transactions`;
export const customerOrdersPath = `${costingPath}/customer-orders`;
export const approvedOrdersPath = `${customerOrdersPath}/approved`;
export const customerOrderPath = (id: string) => `${customerOrdersPath}/${encodeURIComponent(id)}`;
export const commercialAudit = { module: "Finance", subModule: "Costing" } as const;
export const transactionStatus = { priced: 0, cancelled: 1, documented: 2, pfiSent: 3, awaitingApproval: 4, approved: 5, rejected: 6, recostRequired: 7 } as const;
const statusLabels: Record<number, string> = { 0: "Priced", 1: "Cancelled", 2: "Approved, yet to send", 3: "PFI sent", 4: "Awaiting approval", 5: "Approved to customer orders",
  6: "Rejected", 7: "Must be costed again" };
export const transactionStatusLabel = (status: number) => statusLabels[status] ?? "Unknown";
/**
 * A step that reads the transaction's detail (`GET commercial-transactions/{id}`, CanViewCommercialTransactions) needs that key as well
 * as its own: printing the PFI or invoice, recording the PO, and the approval document.
 */
export const withDetail = (key: string) => ({ kind: "all" as const, permissions: [key, commercialKeys.view] });
/** Until the customer's PO is reconciled the transaction can still be cancelled. */
export const cancellable = (transaction: { status: number; customerPoNumber: string | null }) => transaction.customerPoNumber === null
  && transaction.status !== transactionStatus.approved && transaction.status !== transactionStatus.cancelled;
/** A packing list changed after costing, or the documents were rejected: the transaction is priced again before anything else happens. */
export const recostable = (status: number) => status === transactionStatus.recostRequired || status === transactionStatus.rejected;
export const priceSourceLabel = (source: number | null) =>
  source === 0 ? "Customer agreement" : source === 1 ? "Price List Master" : source === 2 ? "Product price" : "Not priced";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const number = z.number().nullish().transform((value) => value ?? null);
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((value) => value ?? []);
export const batchSchema = z.object({ batchNumber: text, manufacturingDate: text, expiryDate: text, packs: z.number() });
const signers = documentSignersSchema.nullish().transform((value) => value ?? []);
export const lineSchema = z.object({
  lineId: text, packingListId: z.string(), packingListReference: text, productId: z.string(), productCode: text, productName: text,
  productPackingId: z.string(), packingStyle: text, packsPerShipper: number, departmentName: text, packs: z.number(), batches: list(batchSchema),
  unitPrice: number, discountPercent: z.number().nullish().transform((value) => value ?? 0), amount: number, currencyId: text,
  currencySymbol: text, currencyName: text, priceSource: number, priceSourceReference: text, problem: text,
});
export const totalSchema = z.object({ currencyId: z.string(), currencySymbol: text, currencyName: text, amount: z.number() });
export const pendingListSchema = z.object({
  id: z.string(), reference: text, customerId: z.string(), customerName: text, orderCode: text, departments: list(z.string()),
  createdAt: z.string(), totalPacks: z.number(), lines: list(lineSchema),
});
export const pendingCustomerSchema = z.object({ customerId: z.string(), customerName: text, packingLists: z.number() });
export const previewSchema = z.object({
  customerId: z.string(), customerName: text, pricedAt: z.string(), totalPacks: z.number(), lines: list(lineSchema),
  totals: list(totalSchema), canConsolidate: z.boolean(), problems: list(z.string()),
});
export const summarySchema = z.object({
  id: z.string(), code: z.string(), status: z.number(), customerId: z.string(), customerName: text, customerEmail: text, createdAt: z.string(),
  createdBy: text, pricedAt: z.string(), packingListCount: z.number(), totalPacks: z.number(), totals: list(totalSchema), version: z.number(),
  pfiCode: text, invoiceCode: text, pfiSentAt: text, documentsApprovedAt: text,
  revisionNumber: z.number().nullish().transform((value) => value ?? 0), customerPoNumber: text, customerPoDate: text, approvedAt: text, rejectedAt: text, rejectionReason: text,
});
export const detailSchema = summarySchema.extend({
  notes: text, cancelledAt: text, cancellationReason: text, lines: list(lineSchema),
  customerAddress: text, customerPhone: text, paymentTerms: text, pfiSigners: signers, invoiceSigners: signers, pfiGeneratedAt: text, pfiGeneratedBy: text,
  invoiceGeneratedAt: text, invoiceGeneratedBy: text, pfiSentBy: text, customerPoAttachmentId: text, customerPoAttachmentName: text,
  customerPoAttachmentLink: text, customerPoNotes: text, customerPoReconciledAt: text, customerPoReconciledBy: text,
  attachments: list(z.object({ id: z.string(), name: text, reference: text, link: text })),
  packingLists: list(z.object({ id: z.string(), reference: text, departments: list(z.string()), totalPacks: z.number(),
    changed: z.boolean().nullish().transform((value) => value ?? false), awaitingApproval: z.boolean().nullish().transform((value) => value ?? false), signers })),
  pfiSentTo: text,
  revisions: list(z.object({ revisionNumber: z.number(), pfiCode: text, invoiceCode: text, pricedAt: text, pfiSentAt: text, pfiSentTo: text, supersededAt: text, supersededBy: text,
    totalPacks: z.number(), totals: list(totalSchema) })),
});
export type CommercialLine = z.infer<typeof lineSchema>;
export type CurrencyTotal = z.infer<typeof totalSchema>;
export type PendingList = z.infer<typeof pendingListSchema>;
export type Preview = z.infer<typeof previewSchema>;
export type TransactionSummary = z.infer<typeof summarySchema>;
export type TransactionDetail = z.infer<typeof detailSchema>;

export const notesSchema = z.object({ notes: z.string().max(2000, "Keep the note within 2,000 characters") });
export const cancelSchema = z.object({ reason: z.string().trim().min(1, "Give the reason for cancelling").max(500, "Keep the reason within 500 characters") });

/** Packs per product across the chosen lists, as the cost-list summary shows them. */
export function productTotals(lines: readonly CommercialLine[]) {
  const byProduct = new Map<string, { product: string; packingStyle: string; packs: number; lists: Set<string> }>();
  for (const line of lines) {
    const key = `${line.productId}|${line.productPackingId}`;
    const entry = byProduct.get(key) ?? { product: line.productName ?? "Product", packingStyle: line.packingStyle ?? "", packs: 0, lists: new Set<string>() };
    entry.packs += line.packs; entry.lists.add(line.packingListId); byProduct.set(key, entry);
  }
  return [...byProduct.values()].map((entry) => ({ ...entry, lists: entry.lists.size }))
    .sort((left, right) => left.product.localeCompare(right.product) || left.packingStyle.localeCompare(right.packingStyle));
}

export const customerPoSchema = z.object({
  customerPoNumber: z.string().trim().min(1, "Enter the customer's PO number").max(100, "Keep the PO number within 100 characters"),
  customerPoDate: z.date({ message: "Choose the PO date" }).refine((value) => value <= new Date(), "The PO date cannot be in the future"),
  notes: z.string().max(2000, "Keep the notes within 2,000 characters"),
});
export type CustomerPoValues = z.infer<typeof customerPoSchema>;
export const rejectSchema = z.object({ comments: z.string().trim().min(1, "Give the reason for rejecting").max(1000, "Keep the reason within 1,000 characters") });
/** Sending the approved PFI and packing lists: by email, or another way that is written down. The invoice is never sent. */
export const sendSchema = z.object({
  method: z.object({ value: z.string(), label: z.string() }), email: z.string(), message: z.string().max(500, "Keep it within 500 characters"),
}).superRefine((value, context) => {
  if (value.method.value === "email" && !z.email().safeParse(value.email.trim()).success) context.addIssue({ code: "custom", path: ["email"], message: "Enter the customer's email address" });
  if (value.method.value !== "email" && !value.message.trim()) context.addIssue({ code: "custom", path: ["message"], message: "Say how they were sent, for example by courier" });
});
export type SendValues = z.infer<typeof sendSchema>;
export const approveSchema = z.object({ comments: z.string().max(1000, "Keep the comment within 1,000 characters") });

/** The PO lines a matching purchase order carries: every PFI line once, with its packs, price and currency. */
export function matchingPoLines(lines: readonly CommercialLine[], packs: ReadonlyMap<string, number>) {
  return lines.flatMap((line) => line.lineId && line.unitPrice !== null && line.currencyId
    ? [{ lineId: line.lineId, packs: packs.get(line.lineId) ?? line.packs, unitPrice: line.unitPrice, currencyId: line.currencyId }] : []);
}

/** The number the PFI and its invoice share, such as ENT/NT/2351126. Servers before December 2026 sent it with a prefix. */
export const sharedNumber = (code: string | null) => code?.replace(/^(PFI|INV)-/, "") ?? "";
