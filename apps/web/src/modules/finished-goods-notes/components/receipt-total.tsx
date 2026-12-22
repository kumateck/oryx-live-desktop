import type { ReactNode } from "react";
import { formatCount, formatShippers } from "@/shared/packing/packs";
import type { ReceiptLine } from "../lib/receipt";

const packText = (value: number) => `${formatCount(value)} ${Math.abs(value) === 1 ? "pack" : "packs"}`;

/** What the count leaves for stock once the damaged and unlabelled shippers are taken off, with the sum it comes from. */
export function ReceiptTotal({ lines, children }: { lines: readonly ReceiptLine[]; children?: ReactNode }) {
  const stock = lines.find((line) => line.field === "stock");
  const counted = lines.find((line) => line.field === "physical");
  const short = lines.find((line) => line.field === "short");
  if (!stock || !counted) return null;
  const off = lines.filter((line) => line.kind === "less" && line.field !== "short" && line.packs > 0);
  return <section aria-label="Goes into stock" className="rounded-md border bg-primary/5 p-3 text-sm">
    <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3 className="font-semibold">Goes into stock</h3>
      <p aria-live="polite" className={stock.packs < 0 ? "font-semibold text-destructive" : "font-semibold"}>{[stock.split ? formatShippers(stock.split) : null, packText(stock.packs)].filter(Boolean).join(" · ")}</p></div>
    <p className="text-xs text-muted-foreground">{formatCount(counted.packs)} counted{off.map((line) => ` − ${formatCount(line.packs)} ${line.label.toLowerCase()}`).join("")} = {packText(stock.packs)}</p>
    {short ? <p className="text-xs text-muted-foreground">Not received: {[short.split ? formatShippers(short.split) : null, packText(short.packs)].filter(Boolean).join(" · ")}</p> : null}
    {stock.packs < 0 ? <p role="alert" className="text-xs text-destructive">More is being taken off than was counted.</p> : null}
    {children}
  </section>;
}
