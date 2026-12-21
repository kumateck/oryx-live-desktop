import { z } from "zod";
import { fgText, type FgLayout } from "@/shared/packing/fg-quantity";

export const repackagingPath = "/warehouse/repackaging";
export const repackagingAudit = { module: "Warehouse", subModule: "Finished Goods Repackaging" } as const;
/** Seeing the records, and the two tasks the department carries out on them. */
export const repackagingKeys = { view: "CanViewFinishedGoodsRepackaging", resend: "CanCreateFgtn", extraMaterial: "CanRequestExtraPacking" } as const;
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
  notes: text, createdAt: z.string(), createdByName: text,
  resentNotes: list(z.object({ id: z.string(), transferNoteNumber: text, quantity: z.number(), createdAt: z.string(), received: z.boolean(), returned: z.boolean() })),
  extraMaterials: list(z.object({ id: z.string(), materialName: text, quantity: z.number(), unit: text, status: text })),
}).transform((record) => ({ ...record, layout: { perShipper: record.packsPerShipper ?? null, baseUnitsPerPack: record.unitsPerPack > 0 ? record.unitsPerPack : null, packName: null, baseName: null } satisfies FgLayout }));
export type Repackaging = z.infer<typeof repackagingSchema>;

export const quantityText = (record: Repackaging, value: number) => value > 0 ? fgText(value, record.layout) : "–";
/** What came back, in one line: "2 shippers · 0 loose damaged, 1 shipper · 0 loose without a label". */
export const returnedText = (record: Repackaging) => [record.damagedQuantity > 0 ? `${quantityText(record, record.damagedQuantity)} damaged` : null,
  record.noLabelQuantity > 0 ? `${quantityText(record, record.noLabelQuantity)} without a label` : null].filter(Boolean).join(", ");
export const sourceText = (record: Repackaging) => record.source === 1 ? `Damaged at loading${record.loadingRecordCode ? ` · ${record.loadingRecordCode}` : ""}` : `Receipt of ${record.transferNoteNumber ?? "a transfer note"}`;
export type RepackagingState = "To repackage" | "Partly sent" | "Sent again";
export const repackagingState = (record: Repackaging): RepackagingState => record.remainingQuantity <= 0 ? "Sent again" : record.resentQuantity > 0 ? "Partly sent" : "To repackage";
export const noteState = (note: Repackaging["resentNotes"][number]) => note.returned ? "Returned" : note.received ? "Received" : "Waiting to be received";
