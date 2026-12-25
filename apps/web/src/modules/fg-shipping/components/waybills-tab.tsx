import { useMemo, useState } from "react";
import { ClipboardCheck, Printer, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ConfirmActionDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { DeliveryCreditNotice } from "@/modules/finance-ledger/public";
import { usePutApiV1ShippingWaybillsByIdDispatchMutation, useGetApiV1ShippingWaybillsQuery } from "../api/shipping-api";
import { deliveryMethodLabel, shipmentStatusLabel, shippingAudit, shippingKeys, waybillStatuses, waybillsSchema, type Waybill } from "../lib/shipping";
import { PodDialog } from "./pod-dialog";
import { WaybillPrint } from "./waybill-print";

const column = dataTableColumns<Waybill>();

/** Tab 3: waybills from issue to proof of delivery. Dispatch takes the stock out; the POD records what arrived. */
export function WaybillsTab({ search }: { search: string }) {
  const table = useServerTable({ pageSize: 30, resetKey: search });
  const query = useGetApiV1ShippingWaybillsQuery({ ...shippingAudit, page: table.page, pageSize: table.pageSize, ...(search.trim() ? { searchQuery: search } : {}) });
  const parsed = useMemo(() => query.data ? waybillsSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  const [dispatching, setDispatching] = useState<Waybill | null>(null);
  const [printing, setPrinting] = useState<Waybill | null>(null);
  const [recording, setRecording] = useState<Waybill | null>(null);
  const [dispatch] = usePutApiV1ShippingWaybillsByIdDispatchMutation();
  const columns = useMemo(() => column.columns([
    column.accessor((row) => row.code ?? "", { id: "code", header: "Waybill", size: 150, cell: ({ row }) => <span className="font-medium">{row.original.code}
      <span className="block text-xs font-normal text-muted-foreground">{row.original.loadingRecordCode}</span></span> }),
    column.accessor((row) => row.customerName ?? "", { id: "customer", header: "Customer", cell: ({ row }) => row.original.customerName ?? "–" }),
    column.accessor("deliveryMethod", { header: "Method", size: 150, cell: ({ row }) => deliveryMethodLabel(row.original.deliveryMethod) }),
    column.accessor((row) => row.vehicle ?? "", { id: "vehicle", header: "Vehicle / driver", cell: ({ row }) => <span>{row.original.vehicle ?? "–"}
      <span className="block text-xs text-muted-foreground">{row.original.driverName ?? ""} {row.original.driverPhone ?? ""}</span></span> }),
    column.accessor("totalLoaded", { header: "Packs", size: 110, cell: ({ row }) => <span className="tabular-nums">{row.original.totalLoaded.toLocaleString()}
      {row.original.shipmentStatus !== null && row.original.shipmentStatus !== 0 ? <span className="block text-xs text-muted-foreground">{row.original.totalDelivered.toLocaleString()} delivered</span> : null}</span> }),
    column.accessor((row) => row.dispatchedAt ?? row.issuedAt ?? "", { id: "date", header: "Date", size: 120, cell: ({ row }) => formatDate(row.original.dispatchedAt ?? row.original.issuedAt) ?? "–" }),
    column.accessor("status", { header: "Status", size: 170, cell: ({ row }) => <span className="flex flex-col items-start gap-1">
      <Badge variant={row.original.status === 0 ? "secondary" : "default"}>{waybillStatuses[row.original.status] ?? "–"}</Badge>
      {shipmentStatusLabel(row.original.shipmentStatus) ? <span className="text-xs text-muted-foreground">{shipmentStatusLabel(row.original.shipmentStatus)}</span> : null}</span> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.code ?? "waybill"}`} items={[
      { id: "print", label: "Print", icon: Printer, require: shippingKeys.view, onSelect: () => setPrinting(row.original) },
      row.original.status === 0 && { id: "dispatch", label: "Dispatch", icon: Send, require: shippingKeys.dispatch, onSelect: () => setDispatching(row.original) },
      row.original.status !== 0 && row.original.shipmentStatus !== 4 && { id: "pod", label: "Record POD", icon: ClipboardCheck, require: shippingKeys.deliver, onSelect: () => setRecording(row.original) },
    ]} /> }),
  ]), []);
  return <>
    <ServerDataTable label="Waybills" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows}
      onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned waybills the app could not read." : null}
      emptyTitle={search.trim() ? "Nothing matches this search" : "No waybills"} emptyDescription="Generate one from a loading record." />
    {dispatching ? <ConfirmActionDialog title={`Dispatch ${dispatching.code ?? "waybill"}?`} destructive={false} require={shippingKeys.dispatch}
      description={`${dispatching.totalLoaded.toLocaleString()} packs leave finished goods stock for ${dispatching.customerName ?? "the customer"}. This cannot be undone.`}
      confirmLabel="Dispatch" busyLabel="Dispatching…" onClose={() => setDispatching(null)}
      onConfirm={async () => { const result = await dispatch({ ...shippingAudit, id: dispatching.id }); return "error" in result ? apiErrorMessage(result.error) : null; }}><DeliveryCreditNotice waybillId={dispatching.id} /></ConfirmActionDialog> : null}
    {printing ? <WaybillPrint waybill={printing} onClose={() => setPrinting(null)} /> : null}
    {recording ? <PodDialog waybill={recording} onClose={() => setRecording(null)} /> : null}
  </>;
}
