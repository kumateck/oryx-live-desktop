import { z } from "zod";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const amount = z.number().nullish().transform((value) => typeof value === "number" && Number.isFinite(value) ? value : 0);
const productionFloor = 3;

export const stockLotsSchema = z.array(z.object({
  materialBatchId: z.string(), batchNumber: text, arNumber: text, quantity: amount, unit: text,
})).nullish().transform((value) => value ?? []);
export type StockLot = z.infer<typeof stockLotsSchema>[number];

/** What one store or production floor holds of a material. */
// The reserved, unavailable and free fields come from the store-stock rule; older servers leave them out.
export const warehouseStockSchema = z.array(z.object({ warehouse: z.object({ id: z.string().nullish(), name: text, type: z.number().nullish() }).nullish(), stockQuantity: amount, expiredQuantity: amount,
  unavailableQuantity: z.number().nullish(), reservedQuantity: z.number().nullish(), freeQuantity: z.number().nullish(),
  // The unit the row is in (optional: older servers sent each store in its own unit without saying which).
  uoM: z.object({ symbol: text }).nullish() }))
  .nullish().transform((value) => (value ?? []).map((entry, index) => {
    const unavailable = entry.unavailableQuantity ?? 0; const usable = Math.max(entry.stockQuantity - entry.expiredQuantity - unavailable, 0); const reserved = entry.reservedQuantity ?? 0;
    return { id: entry.warehouse?.id ?? `store-${index}`, name: entry.warehouse?.name ?? "Unnamed store", onFloor: entry.warehouse?.type === productionFloor,
      total: entry.stockQuantity, expired: entry.expiredQuantity, unavailable, usable, reserved, free: entry.freeQuantity ?? Math.max(usable - reserved, 0), unit: entry.uoM?.symbol ?? null };
  }));
export type WarehouseStock = z.infer<typeof warehouseStockSchema>[number];

export const pipelineStages = ["Purchase requisition", "Supplier sourcing", "Quotation", "Purchase order", "Shipment", "At port", "Cleared", "In transit", "Arrived", "Warehouse receiving", "Quality check", "GRN generated"] as const;

/** A quantity of a material on its way in, and how far it has got. */
export const pipelineSchema = z.array(z.object({ id: z.string().nullish(), reference: text, stage: z.number().nullish(), status: text, quantity: amount, uom: z.object({ symbol: text }).nullish(),
  route: z.number().nullish(), supplierName: text, lots: stockLotsSchema, expectedAvailabilityDate: z.string().nullish(), lastUpdatedAt: z.string().nullish(), departments: z.array(z.string()).nullish() }))
  .nullish().transform((value) => (value ?? []).map((entry, index) => ({ id: `${entry.stage ?? "x"}:${entry.id ?? entry.reference ?? index}`, reference: entry.reference, stage: pipelineStages[entry.stage ?? -1] ?? "In the pipeline",
    status: entry.status, quantity: entry.quantity, unit: entry.uom?.symbol ?? null, route: entry.route === 0 ? "Foreign" : entry.route === 1 ? "Local" : null, supplier: entry.supplierName,
    lots: entry.lots, expected: entry.expectedAvailabilityDate ?? null, updated: entry.lastUpdatedAt ?? null, departments: entry.departments ?? [] })));
export type PipelineRow = z.infer<typeof pipelineSchema>[number];
