import { formatMonthYear } from "@/shared/format/dates";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { priceIn } from "../lib/costing";
import type { CommercialLine, CurrencyTotal } from "../lib/commercial-transactions";

export const packs = (value: number) => `${formatQuantityNumber(value, "entered")} ${value === 1 ? "pack" : "packs"}`;

/** Each product with its batches beneath it, in one cell, as the pending list shows them. */
export function ProductsAndBatches({ lines }: { lines: readonly CommercialLine[] }) {
  return <ul className="space-y-1.5">{lines.map((line) => <li key={`${line.productId}|${line.productPackingId}`}>
    <p className="font-medium">{line.productName}<span className="font-normal text-muted-foreground"> · {line.packingStyle}</span></p>
    <p className="text-xs text-muted-foreground">{line.batches.map((batch) =>
      `${batch.batchNumber ?? "Batch"} (${formatQuantityNumber(batch.packs, "entered")}${batch.expiryDate ? `, exp. ${formatMonthYear(batch.expiryDate)}` : ""})`).join(" · ")}</p>
  </li>)}</ul>;
}

/** Amounts are never converted: one line per currency. */
export function CurrencyTotals({ totals }: { totals: readonly CurrencyTotal[] }) {
  if (totals.length === 0) return <span className="text-muted-foreground">–</span>;
  return <span className="flex flex-col">{totals.map((total) => <span key={total.currencyId} className="tabular-nums">
    {priceIn(total.amount, { name: total.currencyName, symbol: total.currencySymbol })}</span>)}</span>;
}

export function linePrice(line: CommercialLine) {
  return line.unitPrice === null ? "Not priced" : priceIn(line.unitPrice, { name: line.currencyName, symbol: line.currencySymbol });
}
