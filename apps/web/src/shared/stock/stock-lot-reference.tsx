/** The supplier's lot number and its analytical reference identify the same physical stock. */
export function StockLotReference({ number, arNumber }: { number: string | null; arNumber: string | null }) {
  return <><span className="block break-all">{number ?? "Lot number not recorded"}</span>
    <span className="block break-all text-xs text-muted-foreground">AR {arNumber ?? "not recorded"}</span></>;
}
