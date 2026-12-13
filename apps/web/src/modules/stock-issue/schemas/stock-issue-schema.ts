import { stockShelfSchema, stockShelfLocation } from "@/shared/warehouse/stock-location";
import { z } from "zod";
import type { MaterialKind } from "@/shared/reference-data/kind-tabs";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const amount = z.number().nullish().transform((value) => typeof value === "number" && Number.isFinite(value) ? value : 0);
const date = z.string().nullish().transform((value) => value && new Date(value).getFullYear() >= 1900 ? value : null);
const person = z.object({ name: text, firstName: text, lastName: text }).nullish().transform((value) => value?.name ?? ([value?.firstName, value?.lastName].filter(Boolean).join(" ") || null));

const signatory = z.object({ name: text, signature: text, signedAt: date }).nullish().transform((value) => value?.name ? { name: value.name, signature: value.signature, signedAt: value.signedAt } : null);
const checkStatuses = ["Pending", "Checked", "Returned", "Rejected", "NotAssigned"] as const;
const signatories = z.object({ issuedBy: signatory, checkedBy: signatory, receivedBy: signatory, checkStatus: z.string().nullish(), issueId: z.string().nullish() }).nullish()
  .transform((value) => ({ issuedBy: value?.issuedBy ?? null, checkedBy: value?.checkedBy ?? null, receivedBy: value?.receivedBy ?? null,
    checkStatus: (checkStatuses as readonly string[]).includes(value?.checkStatus ?? "") ? value?.checkStatus as (typeof checkStatuses)[number] : null,
    // The issue whose check is its document review.
    issueId: value?.issueId ?? null }));

const line = z.object({ id: z.string().nullish(), quantity: amount, approvedQuantity: z.number().finite().nullish(), status: z.number().nullish(),
  substituteFor: z.object({ name: text, code: text }).nullish(), material: z.object({ id: z.string().nullish(), code: text, name: text, kind: z.number().nullish(), densityGramsPerMilliliter: z.number().finite().nullish() }).nullish(), uoM: z.object({ symbol: text }).nullish(),
  batches: z.array(z.object({ warehouseLocationShelf: stockShelfSchema, quantityToTake: amount, batch: z.object({ id: z.string().nullish(), batchNumber: text, arNumber: text, expiryDate: date, effectiveExpiryDate: date, isReturn: z.boolean().nullish(), uoM: z.object({ symbol: text }).nullish(),
    quantityPerContainer: z.number().finite().nullish(), numberOfContainers: z.number().nullish() }).nullish() })).nullish(),
  issuedQuantity: z.number().finite().nullish(), issueAdjustmentReason: text, issueAdjustedBy: z.object({ name: text }).nullish(), issueAdjustedAt: z.string().nullish() });
const requisition = z.object({ id: z.string().nullish(), contentRevision: z.number().int().nonnegative().nullish(), code: text, status: z.number().nullish(), approved: z.boolean().nullish(), comments: text, createdAt: z.string().nullish(), requestedBy: person, department: z.object({ name: text }).nullish(),
  productionScheduleProduct: z.object({ batchNumber: text, product: z.object({ name: text, code: text }).nullish(), productionSchedule: z.object({ code: text }).nullish() }).nullish(), items: z.array(line).nullish(),
  // An R&D trial asks the same store in the same way, without a production batch.
  trial: z.object({ batchCode: text, projectTitle: text, productName: text }).nullish(),
  signatories, whitePlaceboPreparationId: z.string().uuid().nullish() });

function read(entry: z.infer<typeof requisition>) {
  if (!entry.id) return null;
  const items = (entry.items ?? []).map((item, index) => ({ id: item.id ?? `line-${index}`, materialName: item.material?.name ?? "Unnamed material", materialCode: item.material?.code ?? null, kind: (item.material?.kind === 1 ? 1 : 0) as MaterialKind,
    quantity: item.quantity, approvedQuantity: item.approvedQuantity ?? null, substituteFor: item.substituteFor?.name ?? null, unit: item.uoM?.symbol ?? null, issued: item.status === 3,
    // Converts batches kept in another unit than the line (mass for a liquid asked in ml).
    density: item.material?.densityGramsPerMilliliter ?? null,
    // A packaging line a supervisor set to be issued over or under its requirement, and why.
    issuedQuantity: item.issuedQuantity ?? null, adjustmentReason: item.issueAdjustmentReason, adjustedBy: item.issueAdjustedBy?.name ?? null, adjustedAt: item.issueAdjustedAt ?? null,
    batches: (item.batches ?? []).map((batch, position) => ({ key: `${batch.batch?.id ?? "batch"}-${position}`, number: batch.batch?.batchNumber ?? null, arNumber: batch.batch?.arNumber ?? null, quantity: batch.quantityToTake, unit: batch.batch?.uoM?.symbol ?? null, expires: batch.batch?.effectiveExpiryDate ?? batch.batch?.expiryDate ?? null, returned: batch.batch?.isReturn === true, location: stockShelfLocation(batch.warehouseLocationShelf),
      rack: batch.warehouseLocationShelf?.warehouseLocationRack?.name ?? null, shelf: batch.warehouseLocationShelf?.name ?? batch.warehouseLocationShelf?.code ?? null,
      // Migrated stock records the whole quantity as one container: its pack size is not known.
      containerSize: (batch.batch?.numberOfContainers ?? 0) > 1 && (batch.batch?.quantityPerContainer ?? 0) > 0 ? batch.batch?.quantityPerContainer ?? null : null })) }));
  const schedule = entry.productionScheduleProduct, trial = entry.trial ?? null;
  return { id: entry.id, code: entry.code ?? "No number", status: entry.status ?? 0, approved: entry.approved === true, comments: entry.comments, createdAt: entry.createdAt ?? null, requestedBy: entry.requestedBy, department: entry.department?.name ?? null,
    signatories: entry.signatories, contentRevision: entry.contentRevision ?? 0, whitePlaceboPreparationId: entry.whitePlaceboPreparationId ?? null,
    trial: trial ? { project: trial.projectTitle } : null,
    product: schedule?.product?.name ?? trial?.productName ?? trial?.projectTitle ?? null, productCode: schedule?.product?.code ?? null, schedule: schedule?.productionSchedule?.code ?? null, batch: schedule?.batchNumber ?? trial?.batchCode ?? null, items,
    // A requisition is for one kind of material; the first line says which.
    kind: items[0]?.kind ?? null };
}
/** A stock requisition as the store sees it: what production asked for and the batches set aside to meet it. */
export const stockRequisitionSchema = requisition.transform(read);
export const stockRequisitionRowsSchema = z.array(requisition).nullish().transform((value) => (value ?? []).flatMap((entry) => { const row = read(entry); return row ? [row] : []; }));
export type StockRequisition = z.infer<typeof stockRequisitionRowsSchema>[number];
export type StockLine = StockRequisition["items"][number];
export type IssueSignatories = StockRequisition["signatories"];
