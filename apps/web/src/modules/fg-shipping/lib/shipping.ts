import { z } from "zod";
import { signersField } from "@/shared/reviews/document-signers";

export const shippingAudit = { module: "Warehouse", subModule: "Finished Goods Shipping" } as const;

/** One backend key per task on the Loading, Waybills & Delivery page. */
export const shippingKeys = {
  view: "CanViewFinishedGoodsShipping",
  load: "CanLoadFinishedGoods",
  unload: "CanUnloadFinishedGoods",
  waybill: "CanCreateWaybillForFgw",
  dispatch: "CanDispatchFinishedGoods",
  deliver: "CanDeliverFinishedGoods",
  viewSubstitutions: "CanViewBatchSubstitutions",
  requestSubstitution: "CanRequestBatchSubstitution",
  approveSubstitution: "CanApproveBatchSubstitution",
  rejectSubstitution: "CanRejectBatchSubstitution",
} as const;

export const deliveryMethods = [
  { value: 0, label: "Company transport" },
  { value: 1, label: "Customer pickup" },
  { value: 2, label: "Third-party carrier" },
] as const;
export const waybillStatuses = ["Ready for Dispatch", "Dispatched", "Delivered"] as const;
/** The five proof-of-delivery statuses, in the server's order. */
export const shipmentStatuses = [
  { value: 0, label: "In transit" },
  { value: 1, label: "Partially delivered" },
  { value: 2, label: "Delivered" },
  { value: 3, label: "Delivery exceptions" },
  { value: 4, label: "Closed" },
] as const;
export const substitutionStatuses = ["Pending", "Approved", "Rejected"] as const;
export const deliveryMethodLabel = (value: number) => deliveryMethods.find((item) => item.value === value)?.label ?? "–";
export const shipmentStatusLabel = (value: number | null) => value === null ? null : shipmentStatuses.find((item) => item.value === value)?.label ?? null;

const text = z.string().nullish().transform((value) => value ?? null);
const count = z.number().finite().nonnegative().nullish().transform((value) => value ?? 0);
const id = z.string().min(1);
const flag = z.boolean().nullish().transform((value) => value ?? false);

export const loadableLineSchema = z.object({
  allocateProductionOrderId: id, packingListCode: text, productName: text, productPackingId: text, packingStyle: text,
  packsPerShipper: z.number().nullish().transform((value) => value ?? 0), finishedGoodsTransferNoteId: id, batchNumber: text, plannedPacks: count,
});
/** Packs damaged in an earlier loading that the packing list is still owed. */
const owedSchema = z.object({ allocateProductionOrderId: id, packingListCode: text, productName: text, productPackingId: text, packingStyle: text,
  packsPerShipper: z.number().nullish().transform((value) => value ?? 0), packs: count });
/** Free packs that can replace damaged ones, earliest expiry first. */
const stockSchema = z.object({ finishedGoodsTransferNoteId: id, productPackingId: text, batchNumber: text, expiryDate: text, availablePacks: count });
export const readyForLoadingSchema = z.array(z.object({
  commercialTransactionId: id, code: text, customerName: text, status: text, orderApproved: flag,
  packingLists: z.array(z.string()).nullish().transform((value) => value ?? []), lines: z.array(loadableLineSchema).nullish().transform((value) => value ?? []),
  owed: z.array(owedSchema).nullish().transform((value) => value ?? []), stock: z.array(stockSchema).nullish().transform((value) => value ?? []),
}));
export type ReadyForLoading = z.infer<typeof readyForLoadingSchema>[number];
export type LoadableLine = z.infer<typeof loadableLineSchema>;

export const loadingRecordsSchema = z.array(z.object({
  id, code: text, commercialTransactionCode: text, customerName: text, vehicle: text, containerReference: text, loadingSupervisorName: text,
  driverName: text, driverPhone: text, completedAt: text, status: text, waybillCode: text, orderApproved: flag, dispatched: flag, totalLoaded: count,
  lines: z.array(z.object({ id, packingListCode: text, productName: text, packingStyle: text, batchNumber: text, plannedPacks: count, loadedPacks: count, damagedPacks: count,
    isReplacement: flag, shortageReason: text }))
    .nullish().transform((value) => value ?? []),
}));
export type LoadingRecord = z.infer<typeof loadingRecordsSchema>[number];

export const waybillsSchema = z.array(z.object({
  id, signers: signersField, code: text, loadingRecordCode: text, commercialTransactionCode: text, customerName: text, customerAddress: text,
  deliveryMethod: z.number().int().nullish().transform((value) => value ?? 0), status: z.number().int().nullish().transform((value) => value ?? 0),
  shipmentStatus: z.number().int().nullish().transform((value) => value ?? null), vehicle: text, containerReference: text, driverName: text, driverPhone: text,
  issuedAt: text, dispatchedAt: text, podReference: text, receivedBy: text, deliveryNotes: text, totalLoaded: count, totalDelivered: count,
  lines: z.array(z.object({ id, packingListCode: text, productName: text, packingStyle: text, packsPerShipper: z.number().nullish().transform((value) => value ?? 0),
    batchNumber: text, manufacturingDate: text, expiryDate: text, loadedPacks: count, deliveredPacks: z.number().nullish().transform((value) => value ?? null) }))
    .nullish().transform((value) => value ?? []),
}));
export type Waybill = z.infer<typeof waybillsSchema>[number];

export const substitutionsSchema = z.array(z.object({
  id, code: text, packingListCode: text, productName: text, originalBatch: text, replacementBatch: text, packs: count, reason: text,
  supervisorName: text, status: z.number().int().nullish().transform((value) => value ?? 0), createdAt: text, decisionComments: text,
}));
export type Substitution = z.infer<typeof substitutionsSchema>[number];

export const candidatesSchema = z.array(z.object({
  id, code: text, customerName: text,
  batches: z.array(z.object({ finishedGoodsTransferNoteId: id, batchNumber: text, productName: text, packingStyle: text, packs: count,
    replacements: z.array(z.object({ finishedGoodsTransferNoteId: id, batchNumber: text, expiryDate: text, availablePacks: count })).nullish().transform((value) => value ?? []) }))
    .nullish().transform((value) => value ?? []),
}));
export type SubstitutableList = z.infer<typeof candidatesSchema>[number];

/** Splits whole packs into shippers and loose packs with the line's packs per shipper. */
export function shippers(packs: number, perShipper: number): string {
  if (perShipper <= 0) return `${packs.toLocaleString()} packs`;
  const full = Math.floor(packs / perShipper);
  return `${full.toLocaleString()} shipper${full === 1 ? "" : "s"} · ${(packs - full * perShipper).toLocaleString()} loose`;
}
