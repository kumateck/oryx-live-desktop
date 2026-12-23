import { formatCount } from "@/shared/packing/packs";
import { formatDate } from "@/shared/format/dates";
import { isRefusal, needsCustomer, type BatchHistory, type ExceptionType } from "./exceptions";

/** Where the packs of a new record are taken from: one customer's packs, or the store's own, of one packing style. */
export interface PackSource { key: string; label: string; noteId: string; customerId: string | null; packs: number; perShipper: number | null }

export function packSources(history: BatchHistory, type: ExceptionType): PackSource[] {
  const customers = history.holdings.map((item) => ({ key: `${item.customerId}|${item.finishedGoodsTransferNoteId}`, noteId: item.finishedGoodsTransferNoteId, customerId: item.customerId,
    packs: isRefusal(type) ? item.refusablePacks : item.heldPacks, perShipper: item.packsPerShipper, name: item.customerName ?? "Unnamed customer", style: item.packingStyle }));
  const own = needsCustomer(type) ? [] : history.stocks.map((item) => ({ key: `store|${item.finishedGoodsTransferNoteId}`, noteId: item.finishedGoodsTransferNoteId, customerId: null,
    packs: item.freePacks, perShipper: item.packsPerShipper, name: `No customer, our store (${item.transferNoteNumber ?? "transfer note"})`, style: item.packingStyle }));
  return [...customers, ...own].filter((item) => item.packs > 0).map(({ name, style, ...item }) => ({ ...item, label: [name, style, `${formatCount(item.packs)} packs`].filter(Boolean).join(" · ") }));
}

/** The waybills a batch and packing style left on: the chosen customer's first, then the others, whose packs may have been passed on. */
export function waybillChoices(history: BatchHistory, source: PackSource | null): { value: string; label: string; packingListId: string; waybill: string | null }[] {
  if (!source?.customerId) return [];
  return history.consignments.filter((item) => item.finishedGoodsTransferNoteId === source.noteId)
    .sort((left, right) => Number(right.customerId === source.customerId) - Number(left.customerId === source.customerId))
    .map((item, index) => ({ value: `${item.packingListId}|${index}`, packingListId: item.packingListId, waybill: item.waybillCode,
      label: [item.waybillCode ?? item.loadingCode ?? item.packingListCode ?? "Waybill", item.customerId === source.customerId ? null : item.customerName, formatDate(item.dispatchedAt), `${formatCount(item.dispatchedPacks)} packs`].filter(Boolean).join(" · ") }));
}
