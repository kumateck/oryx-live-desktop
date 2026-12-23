import { z } from "zod";

export const returnsPath = "/warehouse/returns";
export const exceptionAudit = { module: "Warehouse", subModule: "Returns and Exceptions" } as const;
/** One backend key per task on the page. Loading, dispatch and delivery use the finished goods shipping keys. */
export const exceptionKeys = {
  view: "CanViewFinishedGoodsExceptions", log: "CanLogFinishedGoodsException", cancel: "CanCancelFinishedGoodsException",
  repackage: "CanSendExceptionForRepackaging", rework: "CanAuthorizeExceptionRework", destroy: "CanDestroyExceptionGoods",
} as const;

/** In the server's order. */
export const exceptionTypes = [
  { value: 0, label: "Customer Return" }, { value: 1, label: "Transport Damage" }, { value: 2, label: "Product Rejection" }, { value: 3, label: "Batch Recall" },
  { value: 4, label: "Repackaging" }, { value: 5, label: "Authorized Rework" }, { value: 6, label: "Destruction" },
] as const;
export type ExceptionType = (typeof exceptionTypes)[number]["value"];
export const batchRecall = 3;
/** Only a customer can return, receive damaged or be recalled; the other types can also be the store's own packs. */
export const needsCustomer = (type: ExceptionType) => type === 0 || type === 1 || type === batchRecall;
/** Packs short on delivery can still come back as damaged or rejected. */
export const isRefusal = (type: ExceptionType) => type === 1 || type === 2;
export const exceptionTypeOf = (value: string | null | undefined): ExceptionType | null => exceptionTypes.find((item) => String(item.value) === value)?.value ?? null;
export const exceptionTypeLabel = (value: number) => exceptionTypes.find((item) => item.value === value)?.label ?? "Exception";
export const exceptionStatuses = ["In restricted stock", "With department", "Ready to send back", "Loaded", "Closed", "Cancelled"] as const;
export const shipmentStatuses = ["Loaded", "Dispatched", "Delivered"] as const;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const count = z.number().finite().nullish().transform((value) => value ?? 0);
const perShipper = z.number().finite().nullish().transform((value) => value ?? null);
const flag = z.boolean().nullish().transform((value) => value ?? false);
const id = z.string().min(1);
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((value) => value ?? []);

export const exceptionSchema = z.object({
  id, code: z.string().nullish().transform((value) => value ?? "Exception"), type: z.number().int(), status: z.number().int(), batchManufacturingRecordId: id, batchNumber: text, productName: text,
  packingStyle: text, packsPerShipper: perShipper, departmentName: text, customerId: text, customerName: text, packingListCode: text, originalWaybill: text, recalled: flag,
  packs: count, restrictedPacks: count, withDepartmentPacks: count, readyPacks: count, loadedPacks: count, sentBackPacks: count, destroyedPacks: count, returnedToDepartmentPacks: count,
  reason: text, notes: text, destructionEvidence: text, destroyedAt: text, cancellationReason: text, createdAt: z.string(), createdByName: text,
  repackagings: list(z.object({ id, code: text, rework: flag, packs: count, repackedPacks: z.number().nullish().transform((value) => value ?? null), createdAt: text, completedAt: text })),
  shipments: list(z.object({ id, waybillCode: text, status: z.number().int(), packs: count })),
});
export type FgException = z.infer<typeof exceptionSchema>;

export const batchSchema = z.object({ batchManufacturingRecordId: id, batchNumber: text, productName: text, productCode: text, departmentName: text,
  manufacturingDate: text, expiryDate: text, recallCode: text, recallOpen: flag });
export const batchHistorySchema = batchSchema.extend({
  stocks: list(z.object({ finishedGoodsTransferNoteId: id, transferNoteNumber: text, packingStyle: text, packsPerShipper: perShipper, receivedPacks: count, freePacks: count, reservedPacks: count, restrictedPacks: count })),
  consignments: list(z.object({ finishedGoodsTransferNoteId: id, customerId: id, customerName: text, packingListId: id, packingListCode: text, loadingCode: text, waybillCode: text, invoiceNumber: text,
    packingStyle: text, packsPerShipper: perShipper, dispatchedAt: text, deliveredAt: text, dispatchedPacks: count, receivedPacks: count })),
  holdings: list(z.object({ finishedGoodsTransferNoteId: id, customerId: id, customerName: text, packingStyle: text, packsPerShipper: perShipper, dispatchedPacks: count, returnedPacks: count, sentBackPacks: count,
    transferredInPacks: count, transferredOutPacks: count, heldPacks: count, refusablePacks: count })),
  exceptions: list(exceptionSchema),
  transfers: list(z.object({ id, code: text, fromCustomerName: text, toCustomerName: text, toCustomerContact: text, packs: count, packsPerShipper: perShipper, transferredAt: text, reference: text })),
});
export type BatchHistory = z.infer<typeof batchHistorySchema>;

export const shipmentSchema = z.object({
  id, code: z.string().nullish().transform((value) => value ?? "Loading"), waybillCode: text, status: z.number().int(), customerName: text, deliveryAddress: text, customerPhone: text,
  vehicle: text, driverName: text, driverPhone: text, loadingSupervisorName: text, loadedAt: text, dispatchedAt: text, deliveredAt: text, podReference: text, receivedBy: text, deliveryNotes: text,
  lines: list(z.object({ exceptionId: id, exceptionCode: text, productName: text, packingStyle: text, packsPerShipper: perShipper, batchNumber: text, expiryDate: text, packs: count })),
});
export type ReturnShipment = z.infer<typeof shipmentSchema>;
export const shipmentPacks = (shipment: ReturnShipment) => shipment.lines.reduce((sum, line) => sum + line.packs, 0);

/** What can still be done with a record. The server decides again; these only keep pointless entries out of the menu. */
export function dispositions(record: FgException) {
  return {
    repackage: record.restrictedPacks > 0 && !record.recalled,
    destroy: record.restrictedPacks > 0,
    load: record.readyPacks > 0 && record.customerId !== null,
    cancel: record.status === 0 && record.restrictedPacks === record.packs && record.type !== batchRecall,
  };
}
/** Where the packs of a record are now, for the details. Empty places are left out. */
export function packPlaces(record: FgException): { label: string; packs: number }[] {
  return [{ label: "In restricted stock", packs: record.restrictedPacks }, { label: "With the department", packs: record.withDepartmentPacks }, { label: "Ready to send back", packs: record.readyPacks },
    { label: "Loaded, not dispatched", packs: record.loadedPacks }, { label: "Sent back to the customer", packs: record.sentBackPacks }, { label: "Destroyed", packs: record.destroyedPacks },
    { label: "Given to the department to return to stock", packs: record.returnedToDepartmentPacks }].filter((place) => place.packs > 0);
}
