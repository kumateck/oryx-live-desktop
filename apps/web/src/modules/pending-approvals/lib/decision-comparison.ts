import { z } from "zod";
import type { DecisionEvidence } from "../api/decision-evidence";
import { isProductionStockDocument } from "./stock-rejection";

const id = z.object({ id: z.string() }).nullish();
const requisition = z.object({
  id: z.string(), code: z.string().nullish(), requisitionType: z.number(), status: z.number(), approved: z.boolean(),
  contentRevision: z.number().nullish(),
  items: z.array(z.object({
    id: z.string(), material: id, uoM: id, substituteFor: id, quantity: z.number(),
    approvedQuantity: z.number().nullish(), status: z.number(),
  })),
});

/**
 * What a stock requisition approver decides on: the requisition's revision and state and each requested line.
 * Its read also carries live warehouse lots and stock figures, which move with every issue elsewhere and come
 * back in no fixed order; comparing those refused approvals although the request itself had not changed.
 * The server still refuses a decision on a repaired revision.
 */
export function comparableEvidence(type: string, evidence: DecisionEvidence): DecisionEvidence {
  if (!isProductionStockDocument(type)) return evidence;
  return { entries: evidence.entries.map(entry => {
    const parsed = requisition.safeParse(entry.data);
    if (!parsed.success) return entry;
    const r = parsed.data;
    const items = r.items.map(item => ({
      id: item.id, materialId: item.material?.id ?? null, unitId: item.uoM?.id ?? null, substituteForId: item.substituteFor?.id ?? null,
      quantity: item.quantity, approvedQuantity: item.approvedQuantity ?? null, status: item.status,
    })).sort((a, b) => a.id.localeCompare(b.id));
    return { url: entry.url, data: { id: r.id, code: r.code ?? null, requisitionType: r.requisitionType, status: r.status,
      approved: r.approved, contentRevision: r.contentRevision ?? 0, items } };
  }) };
}
