import { z } from "zod";
import { fgStockLayout } from "@/shared/packing/fg-quantity";
import { api } from "@/shared/api/base-api";
import { productionApi } from "@/shared/api/generated/production";
import { addTags } from "@/shared/api/add-tags";
import { signersField } from "@/shared/reviews/document-signers";

export const notesPath = "/warehouse/finished-goods-transfer-notes";
export const notePath = (id: string) => `${notesPath}/${id}`;
export const audit = { module: "Warehouse", subModule: "Finished Goods Transfer Notes" } as const;
export const notePermissions = { view: "CanViewFgtn", approve: "CanApproveFgtn", adjust: "CanAdjustFgtnReceipt", return: "CanReturnFgtn", create: "CanCreateFgtn" } as const;
/** Beta-lactam and non-beta-lactam products are made and stored apart (`Division` on the server). */
export const divisions = [{ id: "beta", label: "Beta", value: 0 }, { id: "non-beta", label: "Non-Beta", value: 1 }] as const;
export type DivisionId = (typeof divisions)[number]["id"];

const text = z.string().nullish().transform((value) => value?.trim() || null);
const amount = z.number().nullish().transform((value) => typeof value === "number" && Number.isFinite(value) ? value : 0);
const date = z.string().nullish().transform((value) => value && new Date(value).getFullYear() >= 1900 ? value : null);
const note = z.object({ signers: signersField, id: z.string().nullish(), approvalRejectedAt: z.string().nullish(), createdAt: z.string().nullish(), createdBy: z.object({ firstName: text, lastName: text }).nullish(), transferNoteNumber: text, fromWarehouse: z.object({ name: text }).nullish(), toWarehouse: z.object({ name: text }).nullish(),
  requiresStockReconciliation: z.boolean().nullish(), packingStyleSnapshot: text, packsPerShipperSnapshot: z.number().nullish(), availableQuantity: amount, physicalQuantity: amount, reservedQuantity: amount, dispatchedQuantity: amount, isOnHold: z.boolean().nullish(), holdReason: text, qualityReleased: z.boolean().nullish(),
  quantityPerPack: amount, productPacking: z.object({ id: z.string().nullish(), name: text, packPerShipper: z.number().nullish(),
    basePackingUoM: z.object({ name: z.string().nullish(), symbol: z.string().nullish() }).nullish(),
    packingLists: z.array(z.object({ uom: z.object({ name: z.string().nullish(), symbol: z.string().nullish() }).nullish(), quantity: z.number().nullish(), order: z.number().nullish() })).nullish() }).nullish(), uoM: z.object({ symbol: text }).nullish(), totalQuantity: amount, quantityReceived: amount, notes: text, qarNumber: text,
  isApproved: z.boolean().nullish(), loose: amount, physicalCount: z.number().nullish(), quarantinedAtReceipt: amount, damagedAtReceipt: amount, noLabelAtReceipt: amount, rejectedAtReceipt: amount,
  repackagingId: z.string().nullish(), repackagingCode: text, returnedAt: z.string().nullish(), returnedByName: text, returnReason: text,
  acceptedAt: z.string().nullish(), receivedByName: text, departmentName: text,
  receiptAdjustments: z.array(z.object({ id: z.string(), previousPhysicalCount: amount, previousReceived: amount, previousQuarantined: amount, previousDamaged: amount, previousNoLabel: amount, previousRejected: amount,
    physicalCount: amount, received: amount, quarantined: amount, damaged: amount, noLabel: amount, rejected: amount, reason: text, adjustedBy: text, adjustedAt: z.string().nullish() })).nullish(), allocatedQuantity: amount, remainingQuantity: amount, pendingAllocatedQuantity: amount,
  batchManufacturingRecord: z.object({ id: z.string().nullish(), batchNumber: text, manufacturingDate: date, expiryDate: date,
    productionScheduleProduct: z.object({ product: z.object({ id: z.string().nullish(), name: text, code: text, genericName: text, category: z.object({ name: text }).nullish() }).nullish() }).nullish() }).nullish() });

function read(entry: z.infer<typeof note>) {
  if (!entry.id) return null;
  const product = entry.batchManufacturingRecord?.productionScheduleProduct?.product;
  const layout = fgStockLayout(entry.productPacking, { unitsPerPack: entry.quantityPerPack, packsPerShipper: entry.packsPerShipperSnapshot });
  return { id: entry.id, number: entry.transferNoteNumber, createdAt: entry.createdAt ?? null, createdBy: [entry.createdBy?.firstName, entry.createdBy?.lastName].filter(Boolean).join(" ") || null, from: entry.fromWarehouse?.name ?? null, to: entry.toWarehouse?.name ?? null,
    productId: product?.id ?? null, productName: product?.name ?? "Unnamed product", productCode: product?.code ?? null, genericName: product?.genericName ?? null, category: product?.category?.name ?? null,
    batchId: entry.batchManufacturingRecord?.id ?? null, batchNumber: entry.batchManufacturingRecord?.batchNumber ?? null, made: entry.batchManufacturingRecord?.manufacturingDate ?? null, expires: entry.batchManufacturingRecord?.expiryDate ?? null,
    packing: entry.productPacking?.name ?? entry.packingStyleSnapshot ?? null, perShipper: layout.perShipper ?? 0, layout, unit: entry.uoM?.symbol ?? null, total: entry.totalQuantity, received: entry.quantityReceived,
    needsReconciliation: entry.requiresStockReconciliation === true, physical: entry.physicalQuantity, reserved: entry.reservedQuantity, available: entry.availableQuantity, dispatched: entry.dispatchedQuantity, held: entry.isOnHold === true, holdReason: entry.holdReason, released: entry.qualityReleased === true,
    physicalCount: entry.physicalCount ?? entry.quantityReceived, quarantined: entry.quarantinedAtReceipt, damaged: entry.damagedAtReceipt, noLabel: entry.noLabelAtReceipt, rejected: entry.rejectedAtReceipt,
    signers: entry.signers, receivedAt: entry.acceptedAt ?? null, receivedBy: entry.receivedByName, department: entry.departmentName,
    adjustments: (entry.receiptAdjustments ?? []).map((item) => ({ ...item, adjustedAt: item.adjustedAt ?? null })),
    loose: entry.loose, allocated: entry.allocatedQuantity, remaining: entry.remainingQuantity, pending: entry.pendingAllocatedQuantity, notes: entry.notes, qar: entry.qarNumber, approved: entry.isApproved === true, refused: entry.approvalRejectedAt != null,
    /** Shippers the department repackaged and sent again, on this record. */
    repackagingId: entry.repackagingId ?? null, repackaging: entry.repackagingCode,
    /** The whole transfer was sent by mistake and went back to the department. */
    returned: entry.returnedAt != null, returnedAt: entry.returnedAt ?? null, returnedBy: entry.returnedByName, returnReason: entry.returnReason };
}
/** Packed product sent from production to the finished goods store: what was sent, what the store received, and what is left. */
export const noteSchema = note.transform(read);
export const noteRowsSchema = z.array(note).nullish().transform((value) => (value ?? []).flatMap((entry) => { const row = read(entry); return row ? [row] : []; }));
export type TransferNote = z.infer<typeof noteRowsSchema>[number];

const list = { type: "FinishedGoods" as const, id: "all" };
export const noteApi = productionApi.enhanceEndpoints({ endpoints: { getApiV1ProductionScheduleFinishedGoodsTransferNote: (definition) => { definition.providesTags = addTags(definition.providesTags, [list]); }, getApiV1ProductionScheduleFinishedGoodsTransferNoteById: (definition) => { definition.providesTags = addTags(definition.providesTags, [list]); },
  getApiV1ProductionScheduleApprovedProducts: (definition) => { definition.providesTags = addTags(definition.providesTags, [list]); }, getApiV1ProductionScheduleApprovedProductsByProductId: (definition) => { definition.providesTags = addTags(definition.providesTags, [list]); } } });
export const { useGetApiV1ProductionScheduleFinishedGoodsTransferNoteQuery, useGetApiV1ProductionScheduleFinishedGoodsTransferNoteByIdQuery, useGetApiV1ProductionScheduleApprovedProductsQuery, useGetApiV1ProductionScheduleApprovedProductsByProductIdQuery } = noteApi;
/** Quarantined and rejected exist only on receipts made before 21 December 2026, so only Adjust sends them. */
export interface ReceiptBody { quantityReceived: number; physicalCount: number; damaged: number; noLabel: number; notes: string | null }
/** The server's receive action has no typed response in its contract, so it is declared here. */
export const { useApproveTransferNoteMutation } = api.injectEndpoints({ endpoints: (build) => ({ approveTransferNote: build.mutation<void, ReceiptBody & { id: string }>({
  query: ({ id, ...body }) => ({ url: `/api/v1/production-schedule/finished-goods-transfer-note/${id}/approve`, method: "PUT", body, headers: { Module: audit.module, SubModule: audit.subModule } }),
  invalidatesTags: (_result, error) => error ? [] : [list] }) }) });
const adjustApi = productionApi.enhanceEndpoints({ endpoints: { putApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReceipt: (definition) => {
  definition.invalidatesTags = (_result, error) => error ? [] : [list]; }, putApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReturn: (definition) => {
  definition.invalidatesTags = (_result, error) => error ? [] : [list, "Activity", "BatchRecords"]; } } });
export const { usePutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReceiptMutation: useAdjustReceiptMutation,
  usePutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReturnMutation: useReturnTransferNoteMutation } = adjustApi;
