import { Input } from "@/components/ui/input";
import { formatMonthYear } from "@/shared/format/dates";
import { replacementKey, type OwedPacks } from "../lib/loading";
import { shippers } from "../lib/shipping";

/** Packs from stock in place of damaged ones: the same batch when it has more, or another batch of the same product and style. */
export function ReplacementStock({ owed, chosen, onChange }: { owed: readonly OwedPacks[]; chosen: ReadonlyMap<string, number>; onChange: (key: string, packs: number) => void }) {
  if (owed.length === 0) return null;
  return <section aria-label="Replace damaged packs" className="space-y-3 rounded-md border p-3">
    <div><h3 className="text-sm font-semibold">Replace damaged packs from stock</h3>
      <p className="text-xs text-muted-foreground">Optional. Damaged packs go back to the department for repackaging. What you do not replace now stays owed to the packing list.</p></div>
    {owed.map((group) => <div key={group.key} className="space-y-1">
      <p className="text-sm"><span className="font-medium">{group.productName ?? "Product"}</span> · {group.packingListCode ?? "Packing list"} · {group.packs.toLocaleString()} packs ({shippers(group.packs, group.perShipper)}) to replace</p>
      {group.stock.length === 0 ? <p className="text-sm text-muted-foreground">No other packs of this packing style are free.</p>
        : <table className="w-full text-left text-sm"><thead className="text-xs text-muted-foreground"><tr>{["Batch", "Expires", "Packs free", "Packs to load"].map((label) => <th key={label} className="px-1 py-1 font-medium">{label}</th>)}</tr></thead>
          <tbody>{group.stock.map((batch) => { const key = replacementKey(group, batch.finishedGoodsTransferNoteId); return <tr key={key} className="border-t">
            <td className="px-1 py-1">{batch.batchNumber ?? "–"}</td><td className="px-1">{formatMonthYear(batch.expiryDate) ?? "–"}</td><td className="px-1 tabular-nums">{batch.availablePacks.toLocaleString()}</td>
            <td className="px-1"><Input type="number" min={0} max={Math.min(group.packs, batch.availablePacks)} step={1} className="h-8 w-24"
              aria-label={`Replacement packs from ${batch.batchNumber ?? "batch"} for ${group.packingListCode ?? "packing list"}`} value={chosen.get(key) ?? 0}
              onChange={(event) => { const packs = Number(event.target.value); onChange(key, Number.isFinite(packs) && packs > 0 ? Math.floor(packs) : 0); }} /></td></tr>; })}</tbody></table>}
    </div>)}
  </section>;
}
