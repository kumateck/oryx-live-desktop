import { useEffect, useMemo, useState } from "react";
import { PackagePlus, Plus } from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { customerPath, quotationPath } from "@/modules/customers/lib/customers";
import { generateDepartmentOrdersPath } from "@/modules/department-orders/public";
import { ApprovalBadge } from "@/shared/approvals/approval-badge";
import { ApprovalAssignee } from "@/shared/approvals/approval-assignee";
import { RejectionNotice } from "@/shared/approvals/rejection-notice";
import { useAccess } from "@/shared/auth/use-access";
import { ClientDataTable, ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { PackQuantity } from "@/shared/packing/pack-quantity";
import { addSplits, formatShippers, shipperSplit } from "@/shared/packing/packs";
import { formatMoney } from "@/shared/procurement/price";
import { usePageSearch } from "@/shared/search/page-search";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useGetApiV1ProductionOrdersByIdQuery, useGetApiV1ProductionOrdersQuery } from "../api/order-api";
import { audit, fulfilment, fulfilmentLabels, orderPath, orderPermissions, ordersPath, orderStatusLabels, orderStatuses, readOrderStatus, type OrderStatus } from "../lib/orders";
import { orderRowsSchema, orderSchema, type OrderLine, type ProductionOrder } from "../schemas/order-schema";
import { PackingListDialog } from "./packing-list-dialog";

function Standing({ status }: { status: OrderStatus }) {
  return <Badge variant={status === 2 ? "default" : status === 1 ? "secondary" : "outline"}>{orderStatusLabels[status]}</Badge>;
}

const column = dataTableColumns<ProductionOrder>();
const orderColumns = column.columns([
  column.accessor("code", { header: "Order", size: 190, cell: ({ row }) => <span className="break-words font-medium">{row.original.code}</span> }),
  column.accessor((row) => row.customer.name, { id: "customer", header: "Customer", cell: ({ row }) => <span className="break-words">{row.original.customer.name}</span> }),
  column.accessor((row) => row.createdAt ?? "", { id: "date", header: "Order date", size: 150, cell: ({ row }) => formatDate(row.original.createdAt) ?? "–" }),
  column.accessor((row) => row.lines.length, { id: "products", header: "Products", size: 110 }),
  column.accessor("total", { header: "Total value", size: 170, cell: ({ row }) => formatMoney(row.original.total, null) }),
  column.accessor("status", { header: "Status", size: 150, cell: ({ row }) => <Standing status={row.original.status} /> }),
]);

/**
 * Each customer's order, at their quotation's prices, by how far it has been packed. Orders are made by generating
 * department production orders from approved quotations; packing lists, invoices and waybills follow the customer order.
 */
export function OrderListPage() {
  const { has } = useAccess();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const status = readOrderStatus(params.get("status"));
  const [busy, setBusy] = useState(false);
  const search = usePageSearch("customer orders", busy);
  const table = useServerTable({ pageSize: 50, resetKey: `${search}|${status}` });
  const query = useGetApiV1ProductionOrdersQuery({ ...audit, page: table.page, pageSize: table.pageSize, status, ...(search.trim() ? { searchQuery: search } : {}) });
  const parsed = useMemo(() => query.data ? orderRowsSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  useEffect(() => { setBusy(query.isFetching); }, [query.isFetching]);
  return <section className="page-fill">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="eyebrow">CRM</p><h1 className="text-xl font-semibold">Customer orders</h1></div>
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Status" className="flex gap-1">{orderStatuses.map((item) => <Button key={item} type="button" size="sm" variant={status === item ? "default" : "outline"} aria-pressed={status === item}
          onClick={() => setParams((current) => { const next = new URLSearchParams(current); next.set("status", String(item)); return next; }, { replace: true })}>{orderStatusLabels[item]}</Button>)}</div>
        {has(orderPermissions.convert) ? <Button asChild size="sm"><Link to={generateDepartmentOrdersPath}><Plus />Generate production orders</Link></Button> : null}
      </div>
    </div>
    <ServerDataTable label="Customer orders" columns={orderColumns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(orderPath(row.id))}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned orders the app could not read." : null}
      emptyTitle={search.trim() ? "No orders match this search" : `No ${orderStatusLabels[status].toLowerCase()} orders`} emptyDescription={search.trim() ? "Search by order number or customer." : "A customer order is made when production orders are generated from the customer's approved quotation."} />
  </section>;
}

const lineColumn = dataTableColumns<OrderLine>();
const lineColumns = lineColumn.columns([
  lineColumn.accessor("productName", { header: "Product", cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.productName}</div><div className="text-xs text-muted-foreground">{[row.original.productCode ?? "No code", row.original.packing].filter(Boolean).join(" · ")}</div></div> }),
  lineColumn.accessor("perShipper", { header: "Packs per shipper", size: 150 }),
  lineColumn.accessor("ordered", { header: "Ordered", size: 190, cell: ({ row }) => <PackQuantity packs={row.original.ordered} split={{ shippers: row.original.shippers, loose: row.original.loose }} /> }),
  lineColumn.accessor("fulfilled", { header: "Packed", size: 190, cell: ({ row }) => <div><PackQuantity packs={row.original.fulfilled} perShipper={row.original.perShipper} /><div className="text-xs text-muted-foreground">{formatShippers(shipperSplit(row.original.remaining, row.original.perShipper))} still to pack</div></div> }),
  lineColumn.display({ id: "status", header: "Status", size: 150, cell: ({ row }) => { const state = row.original.complete ? "fulfilled" : fulfilment(row.original.ordered, row.original.fulfilled);
    return <Badge variant={state === "fulfilled" ? "default" : state === "part" ? "secondary" : "outline"}>{fulfilmentLabels[state]}</Badge>; } }),
]);

function Detail({ order }: { order: ProductionOrder }) {
  const { has } = useAccess();
  const [packing, setPacking] = useState(false);
  const open = order.lines.some((line) => !line.complete && line.remaining > 0);
  const ordered = order.lines.reduce((sum, line) => sum + line.ordered, 0);
  const packed = order.lines.reduce((sum, line) => sum + line.fulfilled, 0);
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`Customer order ${order.code}`} crumbs={[{ label: "Customer orders", to: ordersPath }, { label: order.code }]}
      actions={order.status !== 2 && has(orderPermissions.generatePackingList) ? <Button type="button" size="sm" disabled={!open} title={open ? undefined : "Every product on this order is packed."} onClick={() => setPacking(true)}><PackagePlus />Generate packing list</Button> : null} />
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
