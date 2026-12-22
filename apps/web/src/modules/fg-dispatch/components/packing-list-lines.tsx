import { useState } from "react";
import { ListPlus, Trash2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatMonthYear } from "@/shared/format/dates";
import { cn } from "@/lib/utils";
import { againstRequest, autoAllocate, linePacks, newLineKey, subtotals, type PackingLine } from "../lib/packing-lines";
import type { RequestProduct } from "../lib/packing-lists";

const whole = (value: string) => { const number = Number(value); return Number.isFinite(number) && number >= 0 ? Math.floor(number) : 0; };

/**
 * The request's products as cards (disabled with no stock), the packing list lines, and the product subtotal preview.
 * Choosing cards narrows Auto-allocate FEFO and Add line to those products; with none chosen they cover every product.
 */
export function PackingListLines({ products, lines, onChange }: { products: readonly RequestProduct[]; lines: readonly PackingLine[]; onChange: (lines: PackingLine[]) => void }) {
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const stocked = products.filter((product) => product.available > 0);
  const targets = chosen.size > 0 ? stocked.filter((product) => chosen.has(product.productId)) : stocked;
  const toggle = (id: string) => setChosen((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const change = (key: string, patch: Partial<PackingLine>) => onChange(lines.map((line) => line.key === key ? { ...line, ...patch } : line));
  const preview = subtotals(lines, products);
  return <div className="space-y-4">
    <section aria-label="Available department products" className="flex flex-wrap gap-2">
      {products.map((product) => {
        const disabled = product.available <= 0;
        return <button key={product.productId} type="button" disabled={disabled} aria-pressed={chosen.has(product.productId)} onClick={() => toggle(product.productId)}
          className={cn("min-w-44 rounded-md border px-3 py-2 text-left text-sm transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50",
            chosen.has(product.productId) ? "border-primary bg-primary/5" : "hover:bg-muted/50")}>
          <span className="block font-medium">{product.productName ?? "Unnamed product"}</span>
          <span className="block text-xs text-muted-foreground">Available {product.available.toLocaleString()} · {product.requested > 0 ? `Requested ${product.requested.toLocaleString()}` : "Fully packed"}</span>
        </button>;
      })}
    </section>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-semibold">Batches on this packing list</h3>
      <div className="flex gap-2">
        <Button type="button" size="sm" variant="outline" disabled={targets.length === 0}
          onClick={() => onChange([...lines.filter((line) => !targets.some((product) => product.productId === line.productId)), ...autoAllocate(targets)])}><Wand2 />Auto-allocate FEFO</Button>
        <Button type="button" size="sm" variant="outline" disabled={targets.length === 0}
          onClick={() => { const first = targets[0]; if (first) onChange([...lines, { key: newLineKey(), productId: first.productId, noteId: null, shippers: 0, loose: 0 }]); }}><ListPlus />Add batch</Button>
      </div>
    </div>
    {lines.length === 0 ? <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">Use Auto-allocate FEFO to propose the list, or Add batch to build it by hand.</p>
      : <div className="overflow-x-auto"><table className="w-full min-w-[60rem] text-left text-sm">
        <thead className="text-xs text-muted-foreground"><tr>{["Series No", "Product", "Batch", "MFG date", "EXP date", "Packing Style", "Shippers", "Loose", "Total packs", ""].map((label) =>
          <th key={label || "remove"} className="px-1 py-1 font-medium">{label}</th>)}</tr></thead>
        <tbody>{lines.map((line, index) => {
          const product = products.find((item) => item.productId === line.productId);
          const batch = product?.batches.find((item) => item.finishedGoodsTransferNoteId === line.noteId);
          return <tr key={line.key} className="border-t align-middle">
            <td className="px-1 py-1 tabular-nums">{index + 1}</td>
            <td className="px-1"><Select value={line.productId} onValueChange={(value) => change(line.key, { productId: value, noteId: null })}>
              <SelectTrigger size="sm" aria-label={`Batch ${index + 1} product`} className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>{stocked.map((item) => <SelectItem key={item.productId} value={item.productId}>{item.productName ?? "Unnamed product"}</SelectItem>)}</SelectContent></Select></td>
            <td className="px-1"><Select value={line.noteId ?? ""} onValueChange={(value) => change(line.key, { noteId: value })}>
              <SelectTrigger size="sm" aria-label={`Batch ${index + 1} number`} className="w-36"><SelectValue placeholder="Batch" /></SelectTrigger>
              <SelectContent>{(product?.batches ?? []).map((item) => <SelectItem key={item.finishedGoodsTransferNoteId} value={item.finishedGoodsTransferNoteId}>
                {item.batchNumber ?? "No number"} ({item.availablePacks.toLocaleString()})</SelectItem>)}</SelectContent></Select></td>
            <td className="px-1">{formatMonthYear(batch?.manufacturingDate) ?? "–"}</td>
            <td className="px-1">{formatMonthYear(batch?.expiryDate) ?? "–"}</td>
            <td className="px-1"><span className="block">{batch?.packingStyle ?? product?.packingStyle ?? "–"}</span>
              <span className="block text-xs text-muted-foreground">{(batch?.packsPerShipper || product?.packsPerShipper || 0).toLocaleString()} per shipper</span></td>
            <td className="px-1"><Input type="number" min={0} step={1} aria-label={`Batch ${index + 1} shippers`} className="h-8 w-20" value={line.shippers}
              onChange={(event) => change(line.key, { shippers: whole(event.target.value) })} /></td>
            <td className="px-1"><Input type="number" min={0} step={1} aria-label={`Batch ${index + 1} loose`} className="h-8 w-20" value={line.loose}
              onChange={(event) => change(line.key, { loose: whole(event.target.value) })} /></td>
            <td className="px-1 tabular-nums">{linePacks(line, product?.packsPerShipper ?? 0).toLocaleString()}</td>
            <td className="px-1"><Button type="button" size="icon" variant="ghost" aria-label={`Remove batch ${index + 1}`} onClick={() => onChange(lines.filter((item) => item.key !== line.key))}><Trash2 /></Button></td>
          </tr>;
        })}</tbody></table></div>}
    {preview.rows.length > 0 ? <section aria-label="Product subtotal preview" className="space-y-1">
      <h3 className="font-semibold">Product subtotal preview</h3>
      <table className="w-full text-left text-sm"><thead className="text-xs text-muted-foreground"><tr>{["Product", "Batches", "Shippers", "Loose", "Total Packs", "Requested", "Against request"].map((label) =>
        <th key={label} className="py-1 font-medium">{label}</th>)}</tr></thead>
        <tbody>{preview.rows.map((row) => <tr key={row.productId} className="border-t"><td className="py-1">{row.product}</td><td className="tabular-nums">{row.lines}</td>
          <td className="tabular-nums">{row.shippers.toLocaleString()}</td><td className="tabular-nums">{row.loose.toLocaleString()}</td><td className="tabular-nums">{row.packs.toLocaleString()}</td>
          <td className="tabular-nums">{row.requested.toLocaleString()}</td><td className="tabular-nums">{againstRequest(row.packs, row.requested)}</td></tr>)}</tbody>
        <tfoot><tr className="border-t font-medium"><td className="py-1">{preview.summary.products} product{preview.summary.products === 1 ? "" : "s"}</td><td className="tabular-nums">{preview.summary.lines}</td>
          <td className="tabular-nums">{preview.summary.shippers.toLocaleString()}</td><td className="tabular-nums">{preview.summary.loose.toLocaleString()}</td><td className="tabular-nums">{preview.summary.packs.toLocaleString()}</td><td colSpan={2} /></tr></tfoot></table>
      {preview.rows.some((row) => row.packs > row.requested) ? <p role="status" className="text-sm text-muted-foreground">This list has more packs than the customer requested. Costing charges the packs on this list.</p> : null}
    </section> : null}
  </div>;
}
