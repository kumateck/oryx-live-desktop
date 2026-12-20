import { z } from "zod";
import type { FgLayout } from "@/shared/packing/fg-quantity";
import type { ReceiptBody, TransferNote } from "../notes";

/** Packs in a yield (tablets, bottles…), or null when the packing style does not say how many units fill a pack. */
export function packsOf(yieldUnits: number, layout: Pick<FgLayout, "baseUnitsPerPack">): number | null {
  const perPack = layout.baseUnitsPerPack;
  if (typeof perPack !== "number" || !Number.isFinite(perPack) || perPack <= 0) return null;
  return Math.round((yieldUnits / perPack) * 10_000) / 10_000;
}

// An empty number field reports "not a number"; it counts as none.
const packs = (label: string) => z.number().or(z.nan()).transform((value) => Number.isNaN(value) ? 0 : value)
  .refine((value) => Number.isInteger(value) && value >= 0, `Enter ${label} as whole packs, 0 or more`);

export type ReceiptMode = "approve" | "adjust";
type Sent = Pick<TransferNote, "total" | "layout">;

/**
 * The receipt dialog, in packs: what the store physically counted, and the packs it set aside as quarantined, damaged
 * or rejected. The count cannot be more than was sent; what is set aside cannot be more than the count. Notes are
 * needed for a shortage or anything set aside, and always for an adjustment.
 */
export const receiptSchema = (note: Sent, mode: ReceiptMode) => z.object({
  physical: packs("the physical count"), quarantined: packs("quarantined packs"), damaged: packs("damaged packs"), rejected: packs("rejected packs"),
  notes: z.string().max(500, "Use at most 500 characters and cite the supporting report"),
}).superRefine((value, context) => {
  const sent = packsOf(note.total, note.layout);
  if (sent === null) { context.addIssue({ code: "custom", path: ["physical"], message: "The packing style does not say how many units fill a pack" }); return; }
  if (value.physical > Math.ceil(sent)) context.addIssue({ code: "custom", path: ["physical"], message: `That is more than was sent (${sent.toLocaleString()} packs)` });
  const setAside = value.quarantined + value.damaged + value.rejected;
  if (setAside > value.physical) context.addIssue({ code: "custom", path: ["quarantined"], message: "Quarantined, damaged and rejected packs cannot be more than the physical count" });
  const discrepancy = value.physical < sent || setAside > 0;
  if (!value.notes.trim() && (mode === "adjust" || discrepancy))
    context.addIssue({ code: "custom", path: ["notes"], message: mode === "adjust" ? "Explain the adjustment" : "Explain the shortage, quarantine, damage or rejection" });
});
export type ReceiptValues = z.input<ReturnType<typeof receiptSchema>>;

/** The figures the server records, in base units: counting every pack sent records exactly what was sent. */
export function receiptBody(note: Sent, values: { physical: number; quarantined: number; damaged: number; rejected: number; notes: string }): ReceiptBody | null {
  const perPack = note.layout.baseUnitsPerPack;
  const sent = packsOf(note.total, note.layout);
  if (typeof perPack !== "number" || sent === null) return null;
  const physicalCount = values.physical >= sent ? note.total : values.physical * perPack;
  const quarantined = values.quarantined * perPack, damaged = values.damaged * perPack, rejected = values.rejected * perPack;
  return { physicalCount, quarantined, damaged, rejected, quantityReceived: physicalCount - quarantined - damaged - rejected, notes: values.notes.trim() || null };
}

/** The dialog opens on everything sent for a receipt, and on the recorded figures for an adjustment. */
export function receiptDefaults(note: TransferNote, mode: ReceiptMode): ReceiptValues {
  const pack = (value: number) => Math.floor(packsOf(value, note.layout) ?? 0);
  // Only a count of everything sent can be part of a pack, so the count rounds up to it.
  const counted = (value: number) => Math.ceil(packsOf(value, note.layout) ?? 0);
  return mode === "approve" ? { physical: counted(note.total), quarantined: 0, damaged: 0, rejected: 0, notes: "" }
    : { physical: counted(note.physicalCount), quarantined: pack(note.quarantined), damaged: pack(note.damaged), rejected: pack(note.rejected), notes: "" };
}
