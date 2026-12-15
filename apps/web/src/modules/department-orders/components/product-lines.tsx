import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/shared/format/dates";
import { formatShippers, shipperSplit } from "@/shared/packing/packs";
import type { BatchEstimate } from "../hooks/use-batch-estimates";
import { batchText, customerOrderPath } from "../lib/department-orders";
import type { DepartmentDemand, DepartmentOrderLine } from "../schemas/department-order-schema";

const packs = (value: number, perShipper: number) => `${formatShippers(shipperSplit(value, perShipper))} · ${value.toLocaleString()} packs`;

function Standing({ demand }: { demand: DepartmentDemand }) {
  if (demand.rejected) return <Badge variant="destructive">Rejected, not counted</Badge>;
  if (!demand.orderId) return <Badge variant="outline">New order</Badge>;
  if (!demand.approved) return <Badge variant="outline">Awaiting approval</Badge>;
  return demand.remaining <= 0 ? <Badge>Packed</Badge> : demand.fulfilled > 0 ? <Badge variant="secondary">Part packed</Badge> : <Badge variant="outline">To make</Badge>;
}

/**
 * A department order's products, each with its totals and the customers who asked for it. Production reads the
 * total; each customer's share stays visible underneath.
 */
export function ProductLines({ lines, estimates, linkOrders }: { lines: readonly DepartmentOrderLine[]; estimates: ReadonlyMap<string, BatchEstimate> | null; linkOrders: boolean }) {
  if (lines.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">No products on this order.</p>;
  return <div className="space-y-4">{lines.map((line) => {
    const estimate = estimates?.get(line.key) ?? null;
    return <section key={line.key} aria-label={line.product.name} className="overflow-x-auto rounded-md border">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-3 py-2">
        <div className="min-w-0"><h3 className="break-words font-semibold">{[line.product.code, line.product.name].filter(Boolean).join(" - ")}</h3>
          <p className="text-xs text-muted-foreground">{line.product.packing ?? "No packing style"}{line.product.perShipper ? ` · ${line.product.perShipper} packs per shipper` : ""}</p></div>
        <dl className="grid grid-cols-3 gap-x-6 gap-y-0.5 text-sm">
          <div><dt className="text-xs text-muted-foreground">Ordered</dt><dd className="font-medium">{packs(line.ordered, line.product.perShipper)}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Still to make</dt><dd className="font-medium">{packs(line.remaining, line.product.perShipper)}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Batches to make</dt><dd className="font-medium" title={estimate?.kind === "problem" ? estimate.problem : undefined}>
            {estimate?.kind === "plan" ? batchText(estimate) : estimate?.kind === "problem" ? "Not worked out" : line.remaining > 0 ? "–" : "None"}</dd></div>
        </dl>
      </div>
      <table className="w-full min-w-[760px] table-fixed text-sm">
        <colgroup><col className="w-[24%]" /><col className="w-[16%]" /><col className="w-[16%]" /><col className="w-[16%]" /><col className="w-[10%]" /><col className="w-[18%]" /></colgroup>
        <thead><tr className="border-b text-left text-xs text-muted-foreground">
          <th scope="col" className="px-3 py-1.5 font-medium">Customer</th><th scope="col" className="px-3 py-1.5 font-medium">Customer order</th>
          <th scope="col" className="px-3 py-1.5 text-right font-medium">Ordered</th><th scope="col" className="px-3 py-1.5 text-right font-medium">Still to make</th>
          <th scope="col" className="px-3 py-1.5 font-medium">Due</th><th scope="col" className="px-3 py-1.5 font-medium">Status</th>
        </tr></thead>
        <tbody>{line.customers.map((demand, index) => <tr key={`${demand.orderCode}-${index}`} className="border-b last:border-0">
          <td className="px-3 py-1.5 break-words"><div className="font-medium">{demand.customer.name}</div>{demand.customer.address ? <div className="text-xs text-muted-foreground">{demand.customer.address}</div> : null}</td>
          <td className="px-3 py-1.5 break-words">{linkOrders && demand.orderId ? <Link className="text-primary underline-offset-2 hover:underline" to={customerOrderPath(demand.orderId)}>{demand.orderCode}</Link> : demand.orderCode}
            {demand.quotationCode ? <div className="text-xs text-muted-foreground">Quotation {demand.quotationCode}</div> : null}</td>
          <td className="px-3 py-1.5 text-right">{formatShippers({ shippers: demand.shippers, loose: demand.loose })}<div className="text-xs text-muted-foreground">{demand.ordered.toLocaleString()} packs</div></td>
          <td className="px-3 py-1.5 text-right">{formatShippers(shipperSplit(demand.remaining, line.product.perShipper))}<div className="text-xs text-muted-foreground">{demand.remaining.toLocaleString()} packs</div></td>
          <td className="px-3 py-1.5">{formatDate(demand.promised) ?? "–"}</td>
          <td className="px-3 py-1.5"><Standing demand={demand} /></td>
        </tr>)}</tbody>
      </table>
    </section>;
  })}</div>;
}
