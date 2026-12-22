import type { TransferNote } from "@/modules/finished-goods-notes/notes";
import { daysUntil } from "@/shared/format/due-dates";

export type BatchState = "available" | "reserved" | "count" | "hold" | "expired" | "unreleased" | "blocked" | "gone";
type Quantity = "total" | "received" | "physical" | "reserved" | "available" | "dispatched";
/** One batch in one packing style, added up over its transfers. Quantities are in base units, like the stock itself. */
export interface BatchStock extends Pick<TransferNote, "batchNumber" | "made" | "expires" | "packing" | "perShipper" | "layout" | Quantity> {
  id: string; batchId: string | null; transfers: number; state: BatchState; holdReason: string | null;
  /** In the store but neither reserved nor free: held, expired, or waiting for quality. */
  blocked: number;
}

const quantities: readonly Quantity[] = ["total", "received", "physical", "reserved", "available", "dispatched"];

function stateOf(batch: Pick<BatchStock, Quantity | "expires">, notes: readonly TransferNote[]): BatchState {
  if (notes.some((note) => note.needsReconciliation)) return "count";
  if (batch.physical <= 0) return "gone";
  if (notes.some((note) => note.held)) return "hold";
  // The server stops using a batch on its expiry date, not the day after.
  const days = daysUntil(batch.expires);
  if (days !== null && days <= 0) return "expired";
  if (batch.available > 0) return "available";
  if (!notes.some((note) => note.released)) return "unreleased";
  return batch.reserved > 0 ? "reserved" : "blocked";
}

/** Batches in stock first, the earliest expiry at the top; batches with nothing left follow. */
export function batchStock(notes: readonly TransferNote[]): BatchStock[] {
  const groups = new Map<string, TransferNote[]>();
  for (const note of notes) {
    const key = JSON.stringify([note.batchId ?? note.batchNumber ?? note.id, note.packing, note.layout.baseUnitsPerPack, note.perShipper]);
    groups.set(key, [...groups.get(key) ?? [], note]);
  }
  return [...groups].flatMap(([id, group]) => {
    const [first] = group;
    if (!first) return [];
    const sums = { total: 0, received: 0, physical: 0, reserved: 0, available: 0, dispatched: 0 };
    for (const note of group) for (const name of quantities) sums[name] += note[name];
    const { batchId, batchNumber, made, expires, packing, perShipper, layout } = first;
    return [{ id, batchId, batchNumber, made, expires, packing, perShipper, layout, ...sums, transfers: group.length, state: stateOf({ ...sums, expires }, group),
      holdReason: group.find((note) => note.held)?.holdReason ?? null, blocked: Math.max(0, sums.physical - sums.reserved - sums.available) }];
  }).sort((left, right) => Number(left.state === "gone") - Number(right.state === "gone") || (left.expires ?? "9999").localeCompare(right.expires ?? "9999"));
}

export const batchStates: Record<BatchState, { label: string; tone: "default" | "secondary" | "destructive" | "outline" }> = {
  available: { label: "Available", tone: "default" }, reserved: { label: "All reserved", tone: "secondary" }, count: { label: "Needs a stock count", tone: "destructive" },
  hold: { label: "On hold", tone: "destructive" }, expired: { label: "Expired", tone: "destructive" }, unreleased: { label: "Waiting for quality release", tone: "secondary" },
  blocked: { label: "Not available", tone: "secondary" }, gone: { label: "None left", tone: "outline" },
};
