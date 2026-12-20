import { z } from "zod";
import { costingPath } from "./costing";

/** Costing tabs 1 and 2 of the Final Finished Goods Processes document. */
export const commercialKeys = {
  view: "CanViewCommercialTransactions", create: "CanCreateCommercialTransaction", cancel: "CanCancelCommercialTransaction",
} as const;
export const pendingPath = `${costingPath}/pending`;
export const transactionsPath = `${costingPath}/transactions`;
export const commercialAudit = { module: "Finance", subModule: "Costing" } as const;
export const transactionStatus = { priced: 0, cancelled: 1 } as const;
export const transactionStatusLabel = (status: number) => status === transactionStatus.cancelled ? "Cancelled" : "Priced";
export const priceSourceLabel = (source: number | null) =>
  source === 0 ? "Customer agreement" : source === 1 ? "Price List Master" : source === 2 ? "Product price" : "Not priced";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const number = z.number().nullish().transform((value) => value ?? null);
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((value) => value ?? []);
export const batchSchema = z.object({ batchNumber: text, manufacturingDate: text, expiryDate: text, packs: z.number() });
export const lineSchema = z.object({
  packingListId: z.string(), packingListReference: text, productId: z.string(), productCode: text, productName: text,
  productPackingId: z.string(), packingStyle: text, departmentName: text, packs: z.number(), batches: list(batchSchema),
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
  id: z.string(), code: z.string(), status: z.number(), customerId: z.string(), customerName: text, createdAt: z.string(),
  createdBy: text, pricedAt: z.string(), packingListCount: z.number(), totalPacks: z.number(), totals: list(totalSchema), version: z.number(),
});
export const detailSchema = summarySchema.extend({
  notes: text, cancelledAt: text, cancellationReason: text, lines: list(lineSchema),
  packingLists: list(z.object({ id: z.string(), reference: text, departments: list(z.string()), totalPacks: z.number(),
    changed: z.boolean().nullish().transform((value) => value ?? false) })),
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
