import { z } from "zod";
import type { FgLayout } from "@/shared/packing/fg-quantity";
import type { ReceiptBody, TransferNote } from "../notes";

/** Packs in a yield (tablets, bottles…), or null when the packing style does not say how many units fill a pack. */
export function packsOf(yieldUnits: number, layout: Pick<FgLayout, "baseUnitsPerPack">): number | null {
  const perPack = layout.baseUnitsPerPack;
  if (typeof perPack !== "number" || !Number.isFinite(perPack) || perPack <= 0) return null;
  return Math.round((yieldUnits / perPack) * 10_000) / 10_000;
}

type Layout = Pick<FgLayout, "baseUnitsPerPack" | "perShipper">;
/** Packs in one shipper. A style with no shipper size is counted pack by pack. */
const shipperSize = (layout: Pick<FgLayout, "perShipper">) => layout.perShipper && layout.perShipper > 0 ? layout.perShipper : 1;
// Part of a shipper, such as the loose packs of a transfer, is entered as a decimal; it must still make whole packs.
const clean = (value: number) => Math.round(value * 1e6) / 1e6;

/** Shippers in a yield, with part of a shipper as a decimal. */
export function shippersOf(yieldUnits: number, layout: Layout): number | null {
  const packs = packsOf(yieldUnits, layout);
  return packs === null ? null : Math.round((packs / shipperSize(layout)) * 1e8) / 1e8;
}
/** "shippers", or "packs" for a style that has no shipper size. */
export const countedIn = (layout: Pick<FgLayout, "perShipper">) => shipperSize(layout) > 1 ? "shippers" : "packs";

// An empty number field reports "not a number"; it counts as none.
const number = z.number().or(z.nan()).transform((value) => Number.isNaN(value) ? 0 : value);
const packs = (label: string) => number.refine((value) => Number.isInteger(value) && value >= 0, `Enter ${label} as whole packs, 0 or more`);

export type ReceiptMode = "approve" | "adjust";
type Sent = Pick<TransferNote, "total" | "layout">;

/**
 * The receipt dialog: the packs the store physically counted, and the shippers that are damaged or have no label, which go
 * back to the department. The count cannot be more than was sent; what goes back cannot be more than the count. Notes are
 * needed for a shortage or anything sent back, and always for an adjustment. Quarantined and rejected packs can only be
 * corrected on a receipt made while they were still recorded.
 */
export const receiptSchema = (note: Sent, mode: ReceiptMode) => z.object({
  physical: packs("the physical count"), damaged: number, noLabel: number, quarantined: packs("quarantined packs"), rejected: packs("rejected packs"),
  notes: z.string().max(500, "Use at most 500 characters and cite the supporting report"),
}).superRefine((value, context) => {
  const sent = packsOf(note.total, note.layout);
  if (sent === null) { context.addIssue({ code: "custom", path: ["physical"], message: "The packing style does not say how many units fill a pack" }); return; }
  if (value.physical > Math.ceil(sent)) context.addIssue({ code: "custom", path: ["physical"], message: `That is more than was sent (${sent.toLocaleString()} packs)` });
  const perShipper = shipperSize(note.layout);
  for (const field of ["damaged", "noLabel"] as const)
    if (value[field] < 0 || !Number.isInteger(clean(value[field] * perShipper)))
      context.addIssue({ code: "custom", path: [field], message: perShipper > 1 ? `Enter shippers that make whole packs (${perShipper.toLocaleString()} packs in a shipper)` : "Enter whole packs, 0 or more" });
  const setAside = clean((value.damaged + value.noLabel) * perShipper) + value.quarantined + value.rejected;
  if (setAside > value.physical) context.addIssue({ code: "custom", path: ["damaged"], message: "Damaged and no-label shippers cannot be more than the physical count" });
  const discrepancy = value.physical < sent || setAside > 0;
  if (!value.notes.trim() && (mode === "adjust" || discrepancy))
    context.addIssue({ code: "custom", path: ["notes"], message: mode === "adjust" ? "Explain the adjustment" : "Explain the shortage, damage or missing labels" });
});
export type ReceiptValues = z.input<ReturnType<typeof receiptSchema>>;

/** The figures the server records, in base units: counting every pack sent records exactly what was sent. */
export function receiptBody(note: Sent, values: ReceiptValues): (ReceiptBody & { quarantined: number; rejected: number }) | null {
  const perPack = note.layout.baseUnitsPerPack;
  const sent = packsOf(note.total, note.layout);
  if (typeof perPack !== "number" || sent === null) return null;
  const whole = (value: number) => Number.isFinite(value) ? value : 0;
  const shippers = (value: number) => clean(whole(value) * shipperSize(note.layout)) * perPack;
  const physicalCount = whole(values.physical) >= sent ? note.total : whole(values.physical) * perPack;
  const damaged = shippers(values.damaged), noLabel = shippers(values.noLabel);
  const quarantined = whole(values.quarantined) * perPack, rejected = whole(values.rejected) * perPack;
  return { physicalCount, damaged, noLabel, quarantined, rejected, quantityReceived: physicalCount - quarantined - damaged - noLabel - rejected, notes: values.notes.trim() || null };
}

/** The dialog opens on everything sent for a receipt, and on the recorded figures for an adjustment. */
export function receiptDefaults(note: TransferNote, mode: ReceiptMode): ReceiptValues {
  const pack = (value: number) => Math.floor(packsOf(value, note.layout) ?? 0);
  const shippers = (value: number) => shippersOf(value, note.layout) ?? 0;
  // Only a count of everything sent can be part of a pack, so the count rounds up to it.
  const counted = (value: number) => Math.ceil(packsOf(value, note.layout) ?? 0);
  return mode === "approve" ? { physical: counted(note.total), damaged: 0, noLabel: 0, quarantined: 0, rejected: 0, notes: "" }
    : { physical: counted(note.physicalCount), damaged: shippers(note.damaged), noLabel: shippers(note.noLabel), quarantined: pack(note.quarantined), rejected: pack(note.rejected), notes: "" };
}
