import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { amountText, changeParts, costParts, moneyText, percentText, signedText, unitText } from "../lib/product-profitability";
import type { ProfitFigures, ProfitProduct } from "../schemas/product-profitability";

function Amounts({ title, rows, total }: { title: string; rows: readonly { label: string; value: string }[]; total?: { label: string; value: string } }) {
  return <section aria-label={title} className="space-y-1"><h3 className="text-sm font-semibold">{title}</h3>
    <dl className="text-sm">{rows.map((row) => <div key={row.label} className="flex justify-between gap-3 py-0.5"><dt className="text-muted-foreground">{row.label}</dt><dd className="shrink-0 tabular-nums">{row.value}</dd></div>)}
      {total ? <div className="flex justify-between gap-3 border-t py-0.5 font-medium"><dt>{total.label}</dt><dd className="shrink-0 tabular-nums">{total.value}</dd></div> : null}</dl></section>;
}
/** Why the profit changed since the earlier period. */
export function ProfitChange({ figures }: { figures: ProfitFigures }) {
  const parts = changeParts(figures), change = figures.profit - figures.previousProfit;
  return <Amounts title="Why the profit changed" rows={[{ label: "Profit before", value: moneyText(figures.previousProfit) }, ...parts.map((part) => ({ label: `${part.label}: ${part.help.toLowerCase()}`, value: signedText(part.value) }))]}
    total={{ label: `Profit now (${signedText(change)})`, value: moneyText(figures.profit) }} />;
}
export function CostMadeOf({ figures }: { figures: ProfitFigures }) {
  return <Amounts title="What the cost is made of" rows={costParts(figures).map((part) => ({ label: part.label, value: moneyText(part.value) }))} total={{ label: "Actual cost", value: moneyText(figures.cost) }} />;
}

/** One product: a unit, the change, the cost and its customers. */
export function ProductProfitDetails({ product, currency, onClose }: { product: ProfitProduct; currency: string | null; onClose: () => void }) {
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-3xl">
    <DialogHeader><DialogTitle>{product.name}</DialogTitle><DialogDescription>{currency ? `Amounts are in ${currency}. ` : ""}Sold {amountText(product.quantity, product.unit)}, before {amountText(product.previousQuantity, product.unit)}.{product.shareOfSales !== null ? ` ${percentText(product.shareOfSales)} of all sales.` : ""}</DialogDescription></DialogHeader>
    <DialogBody className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Amounts title={`For one ${product.unit ?? "unit"}`} rows={[{ label: "Price", value: unitText(product.unitPrice) }, { label: "Actual cost", value: unitText(product.unitCost) }]} total={{ label: "Profit", value: unitText(product.unitProfit) }} />
        <CostMadeOf figures={product} />
      </div>
      <ProfitChange figures={product} />
      <section aria-label="Customers" className="space-y-1"><h3 className="text-sm font-semibold">Customers</h3>
        {product.customers.length ? <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-muted-foreground"><th className="py-1 font-normal">Customer</th>{["Sold", "Sales", "Cost", "Profit", "Margin"].map((label) => <th key={label} className="py-1 pl-3 text-right font-normal">{label}</th>)}</tr></thead>
          <tbody>{product.customers.map((row, index) => <tr key={`${row.name}:${index}`} className="border-b last:border-0"><td className="break-words py-1">{row.name}</td>{[amountText(row.quantity, null), moneyText(row.sales), moneyText(row.cost), moneyText(row.profit), percentText(row.margin)].map((value, cell) => <td key={cell} className="py-1 pl-3 text-right tabular-nums">{value}</td>)}</tr>)}</tbody></table></div>
          : <p className="text-sm text-muted-foreground">Nothing was delivered in this period.</p>}
        {product.costOutsideDeliveries !== 0 ? <p className="text-xs text-muted-foreground">Bills or rebates of {moneyText(product.costOutsideDeliveries)} came after the goods were delivered. They are in the cost of the product, but not in the cost of a customer.</p> : null}
      </section>
    </DialogBody></DialogContent></Dialog>;
}
