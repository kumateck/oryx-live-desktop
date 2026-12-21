import { formatMonthYear } from "@/shared/format/dates";
import { formatCount, formatShippers, shipperSplit } from "@/shared/packing/packs";
import type { TransferNote } from "../notes";
import { countedIn, packsOf, shippersOf } from "../lib/receipt";

/** A quantity as packs, with shippers and loose packs under it. */
export function Packs({ value, note }: { value: number; note: Pick<TransferNote, "layout" | "perShipper"> }) {
  const packs = packsOf(value, note.layout);
  if (packs === null) return <span className="text-muted-foreground">Packing style incomplete</span>;
  return <div><div className="font-medium">{formatCount(packs)} {packs === 1 ? "pack" : "packs"}</div>
    {note.perShipper ? <div className="text-xs text-muted-foreground">{formatShippers(shipperSplit(Math.floor(packs), note.perShipper))}</div> : null}</div>;
}

/** The same quantity for a narrow table column: packs, shippers and loose packs, one per line. */
export function PackLines({ value, note }: { value: number; note: Pick<TransferNote, "layout" | "perShipper"> }) {
  const packs = packsOf(value, note.layout);
  if (packs === null) return <span className="text-muted-foreground">Packing style incomplete</span>;
  const split = note.perShipper ? shipperSplit(Math.floor(packs), note.perShipper) : null;
  return <div><div className="font-medium">{formatCount(packs)} {packs === 1 ? "pack" : "packs"}</div>
    {split ? <><div className="text-xs text-muted-foreground">{formatCount(split.shippers)} {split.shippers === 1 ? "shipper" : "shippers"}</div>
      <div className="text-xs text-muted-foreground">{formatCount(split.loose)} loose</div></> : null}</div>;
}

/** The packing style, with its packs per shipper under it. */
export function PackSize({ packing, perShipper }: { packing: string | null; perShipper: number | null }) {
  return <div className="min-w-0"><div className="break-words">{packing ?? "–"}</div>
    {perShipper ? <div className="text-xs text-muted-foreground">{formatCount(perShipper)} per shipper</div> : null}</div>;
}

/** Manufactured and expiry months, one under the other. */
export function MadeAndExpires({ note }: { note: Pick<TransferNote, "made" | "expires"> }) {
  return <div><div>Mfg {formatMonthYear(note.made) ?? "–"}</div><div className="text-xs text-muted-foreground">Exp {formatMonthYear(note.expires) ?? "–"}</div></div>;
}

/** Damaged and unlabelled shippers at receipt, which went back to the department. */
export function SetAside({ note }: { note: TransferNote }) {
  const counts = [note.damaged, note.noLabel].map((value) => shippersOf(value, note.layout));
  if (!note.approved || counts.includes(null)) return <span className="text-muted-foreground">–</span>;
  return <div className="tabular-nums"><div>{counts.map((value) => formatCount(value ?? 0)).join(" / ")}</div>
    <div className="text-xs text-muted-foreground">{countedIn(note.layout)}</div></div>;
}
