import { z } from "zod";
import { fgText, type FgLayout } from "@/shared/packing/fg-quantity";

export const repackagingPath = "/warehouse/repackaging";
export const repackagingAudit = { module: "Warehouse", subModule: "Finished Goods Repackaging" } as const;
/** Seeing the records, and the tasks the department carries out on them. A customer's goods are finished here; the rest are sent on a transfer note. */
export const repackagingKeys = { view: "CanViewFinishedGoodsRepackaging", resend: "CanCreateFgtn", finish: "CanCompleteReturnRepackaging", extraMaterial: "CanRequestExtraPacking" } as const;
/** The batch's extra material page, asking for materials to repackage this record. */
export const extraMaterialPath = (activityId: string, repackagingId: string) => `/production/activities/${encodeURIComponent(activityId)}/extra-material?repackaging=${encodeURIComponent(repackagingId)}`;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const id = z.string().nullish().transform((value) => value || null);
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((value) => value ?? []);

/** Shippers sent back to the department that made them, and what it has sent again. Quantities are yield (base units). */
export const repackagingSchema = z.object({
  id: z.string().min(1), code: z.string().nullish().transform((value) => value ?? "Repackaging"), source: z.number(), transferNoteNumber: text, loadingRecordCode: text, packingListCode: text,
  batchManufacturingRecordId: z.string(), productionScheduleProductId: z.string(), productionActivityId: id, productionActivityStepId: id, batchNumber: text,
  productName: z.string().nullish().transform((value) => value?.trim() || "Unnamed product"), productCode: text, departmentName: text, productPackingId: id, uoMId: id, packingStyle: text,
  unitsPerPack: z.number(), packsPerShipper: z.number().nullish(), damagedQuantity: z.number(), noLabelQuantity: z.number(), resentQuantity: z.number(), remainingQuantity: z.number(),
  notes: text, createdAt: z.string(), createdByName: text, exceptionCode: text, customerName: text, rework: z.boolean().nullish().transform((value) => value ?? false),
  repackedQuantity: z.number().nullish().transform((value) => value ?? null), completedAt: text, completionNotes: text,
  resentNotes: list(z.object({ id: z.string(), transferNoteNumber: text, quantity: z.number(), createdAt: z.string(), received: z.boolean(), returned: z.boolean() })),
  extraMaterials: list(z.object({ id: z.string(), materialName: text, quantity: z.number(), unit: text, status: text })),
}).transform((record) => ({ ...record, layout: { perShipper: record.packsPerShipper ?? null, baseUnitsPerPack: record.unitsPerPack > 0 ? record.unitsPerPack : null, packName: null, baseName: null } satisfies FgLayout }));
export type Repackaging = z.infer<typeof repackagingSchema>;

export const quantityText = (record: Repackaging, value: number) => value > 0 ? fgText(value, record.layout) : "–";
/** What came back, in one line: "2 shippers · 0 loose damaged, 1 shipper · 0 loose without a label". */
export const returnedText = (record: Repackaging) => record.source >= 2 ? `${quantityText(record, record.damagedQuantity + record.noLabelQuantity)} for ${record.rework ? "rework" : "repackaging"}` : [record.damagedQuantity > 0 ? `${quantityText(record, record.damagedQuantity)} damaged` : null,
  record.noLabelQuantity > 0 ? `${quantityText(record, record.noLabelQuantity)} without a label` : null].filter(Boolean).join(", ");
/** Goods a customer returned: they go straight back to that customer and never onto a transfer note. */
export const isCustomerReturn = (record: Repackaging) => record.source === 2;
const exceptionText = (record: Repackaging) => `${isCustomerReturn(record) ? `Returned by ${record.customerName ?? "a customer"}` : "Set aside by the store"}${record.exceptionCode ? ` · ${record.exceptionCode}` : ""}${record.rework ? " · Rework" : ""}`;
export const sourceText = (record: Repackaging) => record.source >= 2 ? exceptionText(record) : record.source === 1 ? `Damaged at loading${record.loadingRecordCode ? ` · ${record.loadingRecordCode}` : ""}` : `Receipt of ${record.transferNoteNumber ?? "a transfer note"}`;
export type RepackagingState = "To repackage" | "To rework" | "Partly sent" | "Sent again" | "Finished";
export const repackagingState = (record: Repackaging): RepackagingState => record.completedAt ? "Finished" : record.remainingQuantity <= 0 ? "Sent again" : record.resentQuantity > 0 ? "Partly sent" : record.rework ? "To rework" : "To repackage";
export const noteState = (note: Repackaging["resentNotes"][number]) => note.returned ? "Returned" : note.received ? "Received" : "Waiting to be received";
