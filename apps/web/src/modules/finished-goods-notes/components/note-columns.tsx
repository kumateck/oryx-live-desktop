import { formatMonthYear } from "@/shared/format/dates";
import { formatCount, formatShippers, shipperSplit } from "@/shared/packing/packs";
import type { TransferNote } from "../notes";
import { packsOf } from "../lib/receipt";

/** A quantity as packs, with shippers and loose packs under it. */
export function Packs({ value, note }: { value: number; note: Pick<TransferNote, "layout" | "perShipper"> }) {
  const packs = packsOf(value, note.layout);
  if (packs === null) return <span className="text-muted-foreground">Packing style incomplete</span>;
  return <div><div className="font-medium">{formatCount(packs)} {packs === 1 ? "pack" : "packs"}</div>
    {note.perShipper ? <div className="text-xs text-muted-foreground">{formatShippers(shipperSplit(Math.floor(packs), note.perShipper))}</div> : null}</div>;
}

/** Manufactured and expiry months, one under the other. */
export function MadeAndExpires({ note }: { note: Pick<TransferNote, "made" | "expires"> }) {
  return <div><div>Mfg {formatMonthYear(note.made) ?? "–"}</div><div className="text-xs text-muted-foreground">Exp {formatMonthYear(note.expires) ?? "–"}</div></div>;
}

/** Quarantined, damaged and rejected packs at receipt. */
export function SetAside({ note }: { note: TransferNote }) {
  if (!note.approved) return <span className="text-muted-foreground">–</span>;
  const pack = (value: number) => formatCount(packsOf(value, note.layout) ?? 0);
  return <span>{pack(note.quarantined)} / {pack(note.damaged)} / {pack(note.rejected)}</span>;
}
