import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { customerOrdersPath, editPermission, editQuotationPath, quotationActions, quotationPermissions, quotationStatuses } from "../lib/quotations";
import type { Quotation } from "../schemas/quotation-schema";
import { QuotationDialogs, type QuotationDialog } from "./quotation-dialogs";
import { QuotationStatusBadge } from "./quotation-status";

type Line = Quotation["lines"][number];
const column = dataTableColumns<Line>();
const columns = column.columns([
  column.accessor((row) => row.productName ?? "", { id: "product", header: "Product", cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.productName ?? "–"}</div><div className="text-xs text-muted-foreground">{row.original.productCode ?? "No code"}</div></div> }),
  column.accessor((row) => row.packingStyle ?? "", { id: "packing", header: "Packing Style", size: 160 }),
  column.accessor("packPerShipper", { header: "Pack per Shipper", size: 140 }),
  column.accessor("shippers", { header: "Shippers", size: 100 }),
  column.accessor("loose", { header: "Loose", size: 90 }),
  column.accessor("totalPacks", { header: "Total Packs", size: 120, cell: ({ row }) => row.original.totalPacks.toLocaleString() }),
  column.accessor((row) => row.departmentName ?? "", { id: "department", header: "Department", size: 140 }),
]);

/** One quotation: its lines, the production orders it generated, its holds and what can be done with it. */
export function QuotationDetail({ quotation, crumbs }: { quotation: Quotation; crumbs: { label: string; to?: string }[] }) {
  const { has } = useAccess();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<QuotationDialog>(null);
  const can = quotationActions(quotation.status);
  const code = quotation.code ?? "Quotation";
  const lines = useMemo(() => quotation.lines, [quotation.lines]);
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`Quotation ${code}`} crumbs={crumbs} actions={<>
      {can.edit && has(editPermission(quotation.status)) ? <Button asChild size="sm"><Link to={editQuotationPath(quotation.id)}>Edit Quotation</Link></Button> : null}
      {can.copy && has(quotationPermissions.create) ? <Button size="sm" variant="outline" onClick={() => setDialog({ kind: "copy", id: quotation.id, code })}>Copy / Duplicate to draft</Button> : null}
      {can.hold && has(quotationPermissions.hold) ? <Button size="sm" variant="outline" onClick={() => setDialog({ kind: "hold", id: quotation.id, code })}>Hold</Button> : null}
      {can.release && has(quotationPermissions.hold) ? <Button size="sm" onClick={() => setDialog({ kind: "release", id: quotation.id, code })}>Release</Button> : null}
      {can.remove && has(quotationPermissions.remove) ? <Button size="sm" variant="destructive" onClick={() => setDialog({ kind: "remove", id: quotation.id, code })}>Delete</Button> : null}
    </>} />
    <KeyFacts>
      <KeyFact label="Customer" value={quotation.customerName ?? "–"} />
      <KeyFact label="Quotation Date" value={formatDate(quotation.quotationDate) ?? "–"} />
      <KeyFact label="Required Delivery Date" value={formatDate(quotation.requiredDeliveryDate) ?? "–"} />
      <KeyFact label="Total Packs" value={quotation.totalPacks.toLocaleString()} />
      <KeyFact label="Status" value={<QuotationStatusBadge status={quotation.status} />} />
    </KeyFacts>
    {quotation.holdNote && quotation.status === quotationStatuses.hold ? <p role="status" className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"><span className="font-medium">On hold:</span> {quotation.holdNote}</p> : null}
    <ClientDataTable label="Product lines" columns={columns} rows={lines} getRowId={(row) => row.productPackingId} fill={false} emptyTitle="No products on this quotation" />
    {quotation.notes ? <section className="rounded-lg border bg-card p-4"><h2 className="text-sm font-semibold">Order Notes</h2><p className="mt-1 whitespace-pre-wrap break-words text-sm">{quotation.notes}</p></section> : null}
    <section className="space-y-2 rounded-lg border bg-card p-4"><h2 className="text-sm font-semibold">Production orders</h2>
      {quotation.productionOrders.length === 0 ? <p className="text-sm text-muted-foreground">Submitting the quotation generates one production order per department.</p>
        : <ul className="divide-y">{quotation.productionOrders.map((order) => <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
          <span className="font-medium">{order.code ?? "–"}</span><span className="text-muted-foreground">{order.departmentName ?? "No department"} · {order.products} {order.products === 1 ? "product" : "products"}</span></li>)}</ul>}</section>
    {quotation.holds.length > 0 ? <section className="space-y-2 rounded-lg border bg-card p-4"><h2 className="text-sm font-semibold">Holds</h2>
      <ol className="divide-y">{quotation.holds.map((hold) => <li key={hold.at} className="py-2 text-sm"><p className="font-medium">{hold.held ? "Held" : "Released"} · {formatDateTime(hold.at) ?? "–"}{hold.by ? ` · ${hold.by}` : ""}</p>
        <p className="break-words text-muted-foreground">{hold.note ?? "No note"}</p></li>)}</ol></section> : null}
    <QuotationDialogs dialog={dialog} onClose={() => setDialog(null)} onRemoved={() => void navigate(customerOrdersPath)} />
  </article>;
}
