import { z } from "zod";
import { isQuotationStatus, type QuotationStatus } from "../lib/quotations";

const text = z.string().nullish().transform((value) => value ?? null);
const status = z.custom<QuotationStatus>((value) => typeof value === "number" && isQuotationStatus(value), "Unknown status");

export const productionRowsSchema = z.array(z.object({
  productId: z.string(), productName: text, productCode: text, productPackingId: text, packingStyle: text, departmentId: z.string(), departmentName: text,
  customers: z.array(z.object({ customerId: z.string(), customerName: text, quotationId: z.string(), quotationCode: text, productionOrderCode: text, packs: z.number(), status }))
    .nullish().transform((value) => value ?? []),
  totalRequestedPacks: z.number(), standardYieldPerBatch: z.number().nullish().transform((value) => value ?? null),
  fullBatches: z.number().nullish().transform((value) => value ?? null), halfBatch: z.boolean(), problem: text,
}));
export type ProductionRow = z.infer<typeof productionRowsSchema>[number];

/** "2 batches + ½", "½ batch", or why no batches can be suggested. */
export function suggestedBatches(row: ProductionRow): string {
  if (row.problem || row.fullBatches === null) return row.problem ?? "Not available";
  const full = row.fullBatches;
  if (full === 0) return row.halfBatch ? "½ batch" : "0 batches";
  return `${full.toLocaleString()} ${full === 1 ? "batch" : "batches"}${row.halfBatch ? " + ½" : ""}`;
}
