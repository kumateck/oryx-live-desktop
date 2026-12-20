import { formatCount, formatShippers } from "@/shared/packing/packs";
import { shippersOf, type PackTotal } from "../approved-products";

/** Total packs on the first line, shippers and loose packs on the second. */
export function PackTotalCell({ total }: { total: PackTotal }) {
  if (total.packs === null) return <span className="text-muted-foreground">Packing style incomplete</span>;
  const split = shippersOf(total);
  return <div><div className="font-medium">{formatCount(total.packs)} {total.packs === 1 ? "pack" : "packs"}</div>
    {total.perShipper && split ? <div className="text-xs text-muted-foreground">{formatShippers(split)}</div> : null}</div>;
}
