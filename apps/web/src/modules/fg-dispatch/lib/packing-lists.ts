import { z } from "zod";

/** Keys of the Packing Lists page and its actions, as the server defines them. */
export const packingListKeys = {
  view: "CanViewPackingList", create: "CanGeneratePackingList", edit: "CanEditPackingList", cancel: "CanCancelFinishedGoodsAllocation",
} as const;
export const packingListAudit = { module: "Finished Goods Warehouse", subModule: "Allocations" } as const;
export const packingListsPath = "/crm/allocations";

/** The full lifecycle the list shows, from the dates the server keeps. */
export type PackingListStatus = "Draft" | "Submitted" | "Costed" | "Loaded" | "Dispatched" | "Delivered" | "Cancelled";
export function packingListStatus(list: { cancelledAt: string | null; status: number; deliveredAt: string | null; dispatchedAt: string | null; loadedAt: string | null;
  commercialTransactionCode: string | null; submittedAt: string | null }): PackingListStatus {
  if (list.cancelledAt || list.status === 5) return "Cancelled";
  if (list.deliveredAt) return "Delivered";
  if (list.dispatchedAt) return "Dispatched";
  if (list.loadedAt) return "Loaded";
  if (list.commercialTransactionCode) return "Costed";
  return list.submittedAt ? "Submitted" : "Draft";
}
/** Edit stays open until the customer's PO is matched, even after costing, which then has to be done again; the server checks the same. */
export const editable = (list: { state: PackingListStatus; poMatched: boolean }) => !list.poMatched && (list.state === "Draft" || list.state === "Submitted" || list.state === "Costed");
/** Cancel stays open until the list is in a commercial transaction. */
export const cancellable = (list: { state: PackingListStatus }) => list.state === "Draft" || list.state === "Submitted";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const date = z.string().nullish().transform((value) => value && new Date(value).getFullYear() >= 1900 ? value : null);
const number = z.number().nullish().transform((value) => typeof value === "number" && Number.isFinite(value) ? value : 0);

const listRow = z.object({
  id: z.string().nullish(), code: text, createdAt: date, packingDate: date, departmentId: z.string().nullish(), departmentName: text,
  departmentProductionOrderId: z.string().nullish(), departmentProductionOrderCode: text, notes: text, submittedAt: date, totalPacks: number,
  commercialTransactionCode: text, customerPoMatched: z.boolean().nullish(), cancelledAt: date, deliveredAt: date, dispatchedAt: date, loadedAt: date, status: z.number().nullish(), approved: z.boolean().nullish(),
  productionOrder: z.object({ id: z.string().nullish(), code: text, customer: z.object({ id: z.string().nullish(), name: text }).nullish() }).nullish(),
  products: z.array(z.object({ product: z.object({ id: z.string().nullish(), name: text }).nullish(), productPacking: z.object({ id: z.string().nullish() }).nullish(),
    fulfilledQuantities: z.array(z.object({ quantity: number, finishedGoodsTransferNote: z.object({ id: z.string().nullish() }).nullish() })).nullish() })).nullish(),
}).transform((row) => {
  if (!row.id) return null;
  const base = { cancelledAt: row.cancelledAt, status: row.status ?? 0, deliveredAt: row.deliveredAt, dispatchedAt: row.dispatchedAt, loadedAt: row.loadedAt,
    commercialTransactionCode: row.commercialTransactionCode, submittedAt: row.submittedAt };
  return {
    id: row.id, code: row.code ?? "No PL Ref", customerId: row.productionOrder?.customer?.id ?? null, customer: row.productionOrder?.customer?.name ?? "Unnamed customer",
    orderId: row.productionOrder?.id ?? null, orderCode: row.productionOrder?.code ?? null, date: row.packingDate ?? row.createdAt,
    departmentId: row.departmentId ?? null, department: row.departmentName, requestId: row.departmentProductionOrderId ?? null, requestCode: row.departmentProductionOrderCode,
    notes: row.notes, totalPacks: row.totalPacks, transaction: row.commercialTransactionCode, poMatched: row.customerPoMatched === true, state: packingListStatus(base),
    lines: (row.products ?? []).flatMap((product) => (product.fulfilledQuantities ?? []).flatMap((line) => product.product?.id && line.finishedGoodsTransferNote?.id
      ? [{ productId: product.product.id, packingId: product.productPacking?.id ?? null, noteId: line.finishedGoodsTransferNote.id, packs: line.quantity }] : [])),
  };
});
export const packingListRowsSchema = z.array(listRow).nullish().transform((rows) => (rows ?? []).flatMap((row) => row ? [row] : []));
export type PackingListRow = z.infer<typeof packingListRowsSchema>[number];

const batch = z.object({ finishedGoodsTransferNoteId: z.string(), batchNumber: text, manufacturingDate: date, expiryDate: date, packingStyle: text,
  packsPerShipper: number, availablePacks: number });
const requestProduct = z.object({ productId: z.string(), productName: text, productCode: text, productPackingId: z.string().nullish(), packingStyle: text,
  packsPerShipper: number, requested: number, available: number, batches: z.array(batch).nullish().transform((rows) => rows ?? []) });
/** A department's customer request (CPO) with what it still asks for and the batches that can fill it, earliest expiry first. */
export const requestsSchema = z.array(z.object({ departmentProductionOrderId: z.string(), code: text, productionOrderId: z.string(), orderCode: text,
  products: z.array(requestProduct).nullish().transform((rows) => rows ?? []) })).nullish().transform((rows) => rows ?? []);
export type CustomerRequest = z.infer<typeof requestsSchema>[number];
export type RequestProduct = CustomerRequest["products"][number];
export type RequestBatch = RequestProduct["batches"][number];
