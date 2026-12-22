import type { LoadableLine, ReadyForLoading } from "./shipping";

export interface LoadingEntry { line: LoadableLine; loaded: number; damaged: number; damageNotes: string; reason: string }
type Stock = ReadyForLoading["stock"][number];
/** Packs a packing list is owed for one packing style: damaged in an earlier loading, or in this one. */
export interface OwedPacks { key: string; allocateProductionOrderId: string; packingListCode: string | null; productPackingId: string; productName: string | null;
  packingStyle: string | null; perShipper: number; packs: number; stock: Stock[] }

const keyOf = (listId: string, packingId: string) => `${listId}|${packingId}`;
/** What a replacement is entered against: an owed packing style and a batch in stock. */
export const replacementKey = (owed: OwedPacks, noteId: string) => `${owed.key}|${noteId}`;

export function owedPacks(transaction: Pick<ReadyForLoading, "owed" | "stock">, entries: readonly LoadingEntry[]): OwedPacks[] {
  const groups = new Map<string, OwedPacks>();
  const add = (item: { allocateProductionOrderId: string; packingListCode: string | null; productPackingId: string | null; productName: string | null; packingStyle: string | null; packsPerShipper: number }, packs: number) => {
    const packing = item.productPackingId;
    if (!packing || packs <= 0) return;
    const key = keyOf(item.allocateProductionOrderId, packing);
    const group = groups.get(key);
    if (group) { group.packs += packs; return; }
    groups.set(key, { key, allocateProductionOrderId: item.allocateProductionOrderId, packingListCode: item.packingListCode, productPackingId: packing, productName: item.productName,
      packingStyle: item.packingStyle, perShipper: item.packsPerShipper, packs, stock: transaction.stock.filter((batch) => batch.productPackingId === packing && batch.availablePacks > 0) });
  };
  for (const item of transaction.owed) add(item, item.packs);
  for (const entry of entries) add(entry.line, entry.damaged);
  return [...groups.values()];
}

/** The replacements as the server takes them. A batch no longer offered, because its damage was cleared, is left out. */
export const replacementLines = (owed: readonly OwedPacks[], chosen: ReadonlyMap<string, number>) => owed.flatMap((group) => group.stock.flatMap((batch) => {
  const packs = chosen.get(replacementKey(group, batch.finishedGoodsTransferNoteId)) ?? 0;
  return packs > 0 ? [{ allocateProductionOrderId: group.allocateProductionOrderId, productPackingId: group.productPackingId, finishedGoodsTransferNoteId: batch.finishedGoodsTransferNoteId, packs }] : [];
}));

/** What stops a loading record from being completed, in the order a loader fixes them. */
export function loadingProblems(header: { vehicle: string; supervisor: string; driver: string; phone: string }, entries: readonly LoadingEntry[],
  owed: readonly OwedPacks[] = [], chosen: ReadonlyMap<string, number> = new Map()): string[] {
  const problems: string[] = [];
  if (!header.vehicle.trim()) problems.push("Enter the vehicle.");
  if (!header.supervisor) problems.push("Choose the loading supervisor.");
  if (!header.driver.trim()) problems.push("Enter the driver's name.");
  if (!header.phone.trim()) problems.push("Enter the driver's phone number.");
  const replacements = replacementLines(owed, chosen);
  if (replacements.length === 0 && entries.every((entry) => entry.loaded === 0 && entry.damaged === 0)) problems.push("Load at least one pack.");
  for (const entry of entries) {
    const name = entry.line.batchNumber ?? "a batch";
    const planned = entry.line.plannedPacks;
    if (!Number.isInteger(entry.loaded) || entry.loaded < 0) problems.push(`Loaded packs for ${name} must be whole packs.`);
    else if (!Number.isInteger(entry.damaged) || entry.damaged < 0) problems.push(`Damaged packs for ${name} must be whole packs.`);
    else if (entry.loaded + entry.damaged > planned) problems.push(entry.damaged > 0 ? `${name}: loaded and damaged packs together cannot be more than the ${planned.toLocaleString()} planned.`
      : `${name}: no more than the ${planned.toLocaleString()} planned packs can be loaded.`);
    else if (entry.loaded + entry.damaged < planned && !entry.reason.trim()) problems.push(`${name}: give the reason for the shortage.`);
  }
  for (const group of owed) {
    const total = replacements.filter((item) => item.allocateProductionOrderId === group.allocateProductionOrderId && item.productPackingId === group.productPackingId).reduce((sum, item) => sum + item.packs, 0);
    if (total > group.packs) problems.push(`${group.productName ?? "A product"} on ${group.packingListCode ?? "the packing list"}: only ${group.packs.toLocaleString()} damaged packs can be replaced.`);
  }
  // Two packing lists may draw on the same batch, so each batch is checked once over all of them.
  for (const batch of new Map(owed.flatMap((group) => group.stock).map((item) => [item.finishedGoodsTransferNoteId, item])).values()) {
    const total = replacements.filter((item) => item.finishedGoodsTransferNoteId === batch.finishedGoodsTransferNoteId).reduce((sum, item) => sum + item.packs, 0);
    if (total > batch.availablePacks) problems.push(`Batch ${batch.batchNumber ?? ""} has only ${batch.availablePacks.toLocaleString()} packs free.`);
  }
  return problems;
}
