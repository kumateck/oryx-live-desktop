import { z } from "zod";
import { addSplits, shipperSplit } from "@/shared/packing/packs";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const packs = z.number().nullish().transform((value) => value ?? 0);

/** What a department sent to the finished goods store, by product and packing style, in packs. */
export const departmentTransferSchema = z.object({
  departmentId: text, departmentName: text, productId: text, productCode: text, productName: text, productPackingId: text, packingStyle: text,
  packsPerShipper: z.number().nullish().transform((value) => value ?? null), batches: packs, transfers: packs,
  transferred: packs, received: packs, sentBack: packs, notReceived: packs, awaitingReceipt: packs, resent: packs,
});
export type DepartmentTransfer = z.output<typeof departmentTransferSchema>;

export interface DepartmentTotal extends Pick<DepartmentTransfer, "transferred" | "received" | "sentBack" | "notReceived" | "awaitingReceipt" | "resent" | "batches" | "transfers"> {
  departmentId: string | null; department: string; products: number; shippers: number; loose: number }

/** One row per department, largest first. Shippers are added product by product, because products pack differently. */
export function departmentTotals(rows: readonly DepartmentTransfer[]): DepartmentTotal[] {
  const groups = new Map<string, DepartmentTransfer[]>();
  for (const row of rows) groups.set(row.departmentId ?? "", [...(groups.get(row.departmentId ?? "") ?? []), row]);
  return [...groups.values()].map((group) => {
    const sum = (read: (row: DepartmentTransfer) => number) => group.reduce((total, row) => total + read(row), 0);
    return { departmentId: group[0]?.departmentId ?? null, department: group[0]?.departmentName ?? "No department", products: new Set(group.map((row) => row.productId)).size,
      batches: sum((row) => row.batches), transfers: sum((row) => row.transfers), transferred: sum((row) => row.transferred), received: sum((row) => row.received),
      sentBack: sum((row) => row.sentBack), notReceived: sum((row) => row.notReceived), awaitingReceipt: sum((row) => row.awaitingReceipt), resent: sum((row) => row.resent),
      ...addSplits(group.map((row) => shipperSplit(row.transferred, row.packsPerShipper))) };
  }).sort((a, b) => b.transferred - a.transferred || a.department.localeCompare(b.department));
}
