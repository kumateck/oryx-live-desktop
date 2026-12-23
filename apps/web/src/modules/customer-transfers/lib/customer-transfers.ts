import { z } from "zod";

export const customerTransfersPath = "/warehouse/customer-transfers";
export const customerTransferAudit = { module: "Warehouse", subModule: "Customer Transfers" } as const;
export const customerTransferKeys = { view: "CanViewCustomerStockTransfers", log: "CanLogCustomerStockTransfer" } as const;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const id = z.string().min(1);
const perShipper = z.number().finite().nullish().transform((value) => value ?? null);

export const customerTransferSchema = z.object({ id, code: z.string().nullish().transform((value) => value ?? "Transfer"), batchNumber: text, productName: text, packingStyle: text, packsPerShipper: perShipper,
  fromCustomerName: text, toCustomerName: text, toCustomerContact: text, packs: z.number(), transferredAt: z.string(), reference: text, notes: text, createdAt: z.string(), createdByName: text });
export type CustomerTransfer = z.infer<typeof customerTransferSchema>;

export const holdingSchema = z.object({ finishedGoodsTransferNoteId: id, customerId: id, customerName: text, batchNumber: text, productName: text, packingStyle: text, packsPerShipper: perShipper, heldPacks: z.number() });
export type Holding = z.infer<typeof holdingSchema>;
export const holdingKey = (holding: Holding) => `${holding.customerId}|${holding.finishedGoodsTransferNoteId}`;
export const transferCustomerSchema = z.object({ id, name: text });
