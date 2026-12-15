import { useMemo, useState } from "react";
import { PackagePlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { customerOrderAudit, customerOrderSchema, PackingListDialog, useGetApiV1ProductionOrdersByIdQuery } from "@/modules/production-orders/public";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { formatShippers, shipperSplit } from "@/shared/packing/packs";
import { customersOf, departmentOrderPermissions, linesOf, type CustomerOrderPart } from "../lib/department-orders";
import type { DepartmentOrder } from "../schemas/department-order-schema";

/** Loads the customer order and opens the existing packing list with only this department's products on it. */
function PackCustomerOrder({ part, onClose }: { part: CustomerOrderPart & { orderId: string }; onClose: () => void }) {
  const query = useGetApiV1ProductionOrdersByIdQuery({ ...customerOrderAudit, id: part.orderId });
  const order = useMemo(() => {
    const parsed = customerOrderSchema.safeParse(query.data ?? null);
    if (!parsed.success || !parsed.data) return null;
    const mine = linesOf(part);
    return { ...parsed.data, lines: parsed.data.lines.filter((line) => mine.has(`${line.productId ?? ""}|${line.packingId ?? ""}`)) };
  }, [query.data, part]);
  if (query.isLoading) return <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Spinner />Opening {part.orderCode}…</p>;
  if (!order) return <p role="alert" className="text-sm text-destructive">{query.error ? apiErrorMessage(query.error) : `Customer order ${part.orderCode} could not be read.`}</p>;
  return <PackingListDialog order={order} onClose={onClose} />;
}

/**
 * The warehouse's customer view of a department order: choose a customer and see only what they asked this
 * department for, customer order by customer order, and make each one's packing list as before.
 */
export function CustomerFulfilment({ order }: { order: DepartmentOrder }) {
  const { has } = useAccess();
  const customers = useMemo(() => customersOf(order), [order]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [packing, setPacking] = useState<(CustomerOrderPart & { orderId: string }) | null>(null);
  const customer = customers.find((item) => item.key === chosen) ?? null;
  const canPack = has(departmentOrderPermissions.packingList);
  return <section aria-label="Customers" className="space-y-3">
    <h2 className="text-base font-semibold">Customers</h2>
    <div role="group" aria-label="Choose a customer" className="flex flex-wrap gap-2">{customers.map((item) => <Button key={item.key} type="button" size="sm" variant={item.key === chosen ? "default" : "outline"}
      aria-pressed={item.key === chosen} onClick={() => setChosen(item.key)}>{item.name}<span className="text-xs opacity-80">{item.remaining > 0 ? `${item.remaining.toLocaleString()} packs to go` : "packed"}</span></Button>)}</div>
    {!customer ? <p className="text-sm text-muted-foreground">Choose a customer to see what they asked this department for and make their packing list.</p>
      : customer.orders.map((part) => {
        const open = part.lines.some((line) => line.demand.remaining > 0);
        const orderId = part.orderId;
        return <div key={part.orderCode} className="overflow-x-auto rounded-md border">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
            <div><span className="font-semibold">{customer.name}</span> · {part.orderCode}{part.quotationCode ? <span className="text-muted-foreground"> · Quotation {part.quotationCode}</span> : null}
              <span className="text-muted-foreground"> · Due {formatDate(part.promised) ?? "not set"}</span></div>
            <div className="flex items-center gap-2">
              {part.rejected ? <Badge variant="destructive">Rejected</Badge> : !part.approved ? <Badge variant="outline">Awaiting approval</Badge> : null}
              {canPack && orderId && !part.rejected ? <Button type="button" size="sm" disabled={!open} title={open ? undefined : "Everything this customer asked this department for is packed."}
                onClick={() => setPacking({ ...part, orderId })}><PackagePlus />Generate packing list</Button> : null}
            </div>
          </div>
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b text-left text-xs text-muted-foreground"><th scope="col" className="px-3 py-1.5 font-medium">Product</th><th scope="col" className="px-3 py-1.5 text-right font-medium">Ordered</th>
              <th scope="col" className="px-3 py-1.5 text-right font-medium">Packed</th><th scope="col" className="px-3 py-1.5 text-right font-medium">Still to pack</th></tr></thead>
            <tbody>{part.lines.map((line) => <tr key={line.key} className="border-b last:border-0">
              <td className="px-3 py-1.5 break-words">{[line.product.code, line.product.name].filter(Boolean).join(" - ")}<div className="text-xs text-muted-foreground">{line.product.packing ?? "No packing style"}</div></td>
              <td className="px-3 py-1.5 text-right">{formatShippers({ shippers: line.demand.shippers, loose: line.demand.loose })}</td>
              <td className="px-3 py-1.5 text-right">{formatShippers(shipperSplit(line.demand.fulfilled, line.product.perShipper))}</td>
              <td className="px-3 py-1.5 text-right font-medium">{formatShippers(shipperSplit(line.demand.remaining, line.product.perShipper))}<div className="text-xs font-normal text-muted-foreground">{line.demand.remaining.toLocaleString()} packs</div></td>
            </tr>)}</tbody>
          </table>
        </div>;
      })}
    {packing ? <PackCustomerOrder part={packing} onClose={() => setPacking(null)} /> : null}
  </section>;
}
