import { useMemo, useState } from "react";
import { PackagePlus } from "lucide-react";
import { Link, useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { customerPath, quotationPath } from "@/modules/customers/lib/customers";
import { ApprovalBadge } from "@/shared/approvals/approval-badge";
import { ApprovalAssignee } from "@/shared/approvals/approval-assignee";
import { RejectionNotice } from "@/shared/approvals/rejection-notice";
import { useAccess } from "@/shared/auth/use-access";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { PackQuantity } from "@/shared/packing/pack-quantity";
import { addSplits, formatShippers, shipperSplit } from "@/shared/packing/packs";
import { formatMoney } from "@/shared/procurement/price";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useGetApiV1ProductionOrdersByIdQuery } from "../api/order-api";
import { audit, fulfilment, fulfilmentLabels, orderPermissions, ordersPath, orderStatusLabels, type OrderStatus } from "../lib/orders";
import { orderSchema, type OrderLine, type ProductionOrder } from "../schemas/order-schema";
import { PackingListDialog } from "./packing-list-dialog";

function Standing({ status }: { status: OrderStatus }) {
  return <Badge variant={status === 2 ? "default" : status === 1 ? "secondary" : "outline"}>{orderStatusLabels[status]}</Badge>;
}


const lineColumn = dataTableColumns<OrderLine>();
const lineColumns = lineColumn.columns([
  lineColumn.accessor("productName", { header: "Product", cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.productName}</div><div className="text-xs text-muted-foreground">{[row.original.productCode ?? "No code", row.original.packing].filter(Boolean).join(" · ")}</div></div> }),
  lineColumn.accessor("perShipper", { header: "Packs per shipper", size: 150 }),
  lineColumn.accessor("ordered", { header: "Ordered", size: 190, cell: ({ row }) => <PackQuantity packs={row.original.ordered} split={{ shippers: row.original.shippers, loose: row.original.loose }} /> }),
  lineColumn.accessor("fulfilled", { header: "Packed", size: 190, cell: ({ row }) => <div><PackQuantity packs={row.original.fulfilled} perShipper={row.original.perShipper} /><div className="text-xs text-muted-foreground">{row.original.fulfilled > row.original.ordered ? `${(row.original.fulfilled - row.original.ordered).toLocaleString()} more than ordered` : `${formatShippers(shipperSplit(row.original.remaining, row.original.perShipper))} still to pack`}</div></div> }),
  lineColumn.display({ id: "status", header: "Status", size: 150, cell: ({ row }) => { const state = row.original.complete ? "fulfilled" : fulfilment(row.original.ordered, row.original.fulfilled);
    return <Badge variant={state === "fulfilled" ? "default" : state === "part" ? "secondary" : "outline"}>{fulfilmentLabels[state]}</Badge>; } }),
]);

function Detail({ order }: { order: ProductionOrder }) {
  const { has } = useAccess();
  const [packing, setPacking] = useState(false);
  // A fully packed order can still take packs the customer agrees to add.
  const open = order.lines.some((line) => line.ordered > 0);
  const ordered = order.lines.reduce((sum, line) => sum + line.ordered, 0);
  const packed = order.lines.reduce((sum, line) => sum + line.fulfilled, 0);
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`Customer order ${order.code}`} crumbs={[{ label: "Customer orders", to: ordersPath }, { label: order.code }]}
      actions={has(orderPermissions.generatePackingList) ? <Button type="button" size="sm" disabled={!open} title={open ? undefined : "This order has no products to pack."} onClick={() => setPacking(true)}><PackagePlus />Generate packing list</Button> : null} />
    <div className="flex flex-wrap items-center gap-2"><Standing status={order.status} />{order.approved || order.rejected ? <ApprovalBadge approved={order.approved} rejected={order.rejected} /> : null}
      {!order.approved && !order.rejected ? <ApprovalAssignee modelType="ProductionOrder" modelId={order.id} /> : null}
      <span className="text-sm text-muted-foreground">Created {formatDate(order.createdAt) ?? "on an unrecorded date"}{order.createdBy ? ` by ${order.createdBy}` : ""}</span></div>
    {order.rejected ? <RejectionNotice modelType="ProductionOrder" modelId={order.id} label="production order" require={orderPermissions.edit} /> : null}
    <KeyFacts>
      <KeyFact label="Products" value={order.lines.length} />
      <KeyFact label="Ordered" value={formatShippers(addSplits(order.lines.map((line) => ({ shippers: line.shippers, loose: line.loose }))))} note={`${ordered.toLocaleString()} packs · ${packed.toLocaleString()} packed`} />
      <KeyFact label="Total value" value={formatMoney(order.total, null)} />
      <KeyFact label="Promised delivery" value={formatDate(order.promised) ?? "Not set"} />
      <KeyFact label="Delivered" value={formatDate(order.delivered) ?? "Not yet"} />
    </KeyFacts>
    <DetailGroup title="Customer">
      <DetailItem label="Company" value={order.customer.id ? <Link className="text-primary underline-offset-2 hover:underline" to={customerPath(order.customer.id)}>{order.customer.name}</Link> : order.customer.name} />
      <DetailItem label="Email" value={order.customer.email} />
      <DetailItem label="Phone" value={order.customer.phone} />
      <DetailItem label="Address" value={order.customer.address} />
      <DetailItem label="Quotation" value={order.quotationId ? <Link className="text-primary underline-offset-2 hover:underline" to={quotationPath(order.quotationId)}>Open the quotation this order came from</Link> : null} />
    </DetailGroup>
    <ClientDataTable label="Ordered products" columns={lineColumns} rows={order.lines} getRowId={(row) => row.key} fill={false} emptyTitle="No products on this order" />
    {packing ? <PackingListDialog order={order} onClose={() => setPacking(false)} /> : null}
  </article>;
}

/** One order: the customer, what was ordered, and how far it has been packed. */
export function OrderDetailPage() {
  const { id = "" } = useParams();
  const query = useGetApiV1ProductionOrdersByIdQuery({ ...audit, id }, { skip: !id });
  const order = useMemo(() => { const parsed = orderSchema.safeParse(query.data ?? null); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading order" groups={3} />;
  if (!order) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center">
    <h1 className="text-lg font-semibold">Order unavailable</h1><p className="text-sm text-muted-foreground">{query.error ? apiErrorMessage(query.error) : "The server returned an order the app could not read."}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button><Button asChild size="sm"><Link to={ordersPath}>Customer orders</Link></Button></div></div>;
  return <Detail order={order} />;
}
