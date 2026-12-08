import { z } from "zod";
export const stockDiscrepancySchema = z.object({
  id: z.string().min(1), shelfMaterialBatchId: z.string().min(1), batchNumber: z.string(), arNumber: z.string().nullish(), materialName: z.string(), unit: z.string(),
  systemQuantitySnapshot: z.number().finite(), physicalQuantity: z.number().finite().nonnegative(), variance: z.number().finite(),
  reasonCode: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)]), notes: z.string(),
  approved: z.boolean(), rejected: z.boolean(), reconciledAt: z.string().nullish(), createdAt: z.string(),
});
export type StockDiscrepancy = z.infer<typeof stockDiscrepancySchema>;
export const shelfSchema = z.object({ id: z.string().min(1), quantity: z.number().finite(),
  materialBatch: z.object({ id: z.string().min(1), batchNumber: z.string().nullish(), arNumber: z.string().nullish(),
    material: z.object({ id: z.string().nullish(), code: z.string().nullish(), name: z.string().nullish() }).nullish() }),
  uoM: z.object({ symbol: z.string().nullish() }).nullish(),
  warehouseLocationShelf: z.object({ code: z.string().nullish(), name: z.string().nullish(),
    warehouseLocationRack: z.object({ name: z.string().nullish(), warehouseLocation: z.object({
      warehouse: z.object({ name: z.string().nullish() }).nullish(),
    }).nullish() }).nullish() }).nullish(),
});
export type DiscrepancyShelf = z.infer<typeof shelfSchema>;
const choice = z.object({ value: z.string().min(1), label: z.string() });
const selected = (message: string) => choice.nullable().refine((value): boolean => value !== null, message);
export const stockCountFormSchema = z.object({
  material: selected("Choose a material"), batch: selected("Choose a batch"), shelf: selected("Choose a shelf"),
  count: z.number().finite().nonnegative(), reason: z.enum(["0", "1", "2", "3", "4", "5", "6"]), notes: z.string().trim().min(10).max(10000),
});
export type StockCountValues = z.infer<typeof stockCountFormSchema>;
export const stockDiscrepancyAudit = { module: "Warehouse", subModule: "Stock Discrepancies" };
export const stockDiscrepancyPath = (id: string) => `/warehouse/stock-discrepancies/${encodeURIComponent(id)}`;
export const stockDiscrepancyStatus = (row: StockDiscrepancy) => row.reconciledAt ? "Reconciled" : row.rejected ? "Rejected" : row.approved ? "Approved, awaiting reconciliation" : "Pending approval";
export const discrepancyReasons = ["Physical count", "Damage", "Theft", "Expiry", "Data entry error", "Returned goods", "Other"] as const;
