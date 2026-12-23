import { useMemo, useState } from "react";
import { ClipboardCheck, Printer, Send, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { shippingKeys } from "@/modules/fg-shipping/public";
import { ConfirmActionDialog, ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { formatCount } from "@/shared/packing/packs";
import { useDispatchReturnMutation, useShipmentsQuery, useUnloadReturnMutation } from "../api/exceptions-api";
import { exceptionAudit, exceptionKeys, shipmentPacks, shipmentSchema, shipmentStatuses, type ReturnShipment } from "../lib/exceptions";
import { DeliveryDialog } from "./delivery-dialog";
import { ReturnWaybillPrint } from "./return-waybill-print";

const column = dataTableColumns<ReturnShipment>();
type Action = { kind: "print" | "dispatch" | "unload" | "deliver"; shipment: ReturnShipment };

/** Repackaged goods loaded straight back to their customers, from loading to delivery. */
export function ShipmentsTab({ search }: { search: string }) {
  const table = useServerTable({ pageSize: 30, resetKey: search });
  const query = useShipmentsQuery({ ...exceptionAudit, page: table.page, pageSize: table.pageSize, ...(search.trim() ? { searchQuery: search.trim() } : {}) });
  const parsed = useMemo(() => query.data ? shipmentSchema.array().safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  const [action, setAction] = useState<Action | null>(null);
  const [dispatch] = useDispatchReturnMutation();
  const [unload] = useUnloadReturnMutation();
  const columns = useMemo(() => column.columns([
    column.accessor((row) => row.waybillCode ?? "", { id: "waybill", header: "Waybill", size: 140, cell: ({ row }) => <div className="font-medium">{row.original.waybillCode ?? "–"}<div className="text-xs font-normal text-muted-foreground">{row.original.code}</div></div> }),
    column.accessor((row) => row.customerName ?? "", { id: "customer", header: "Customer", size: 170, cell: ({ row }) => row.original.customerName ?? "–" }),
    column.display({ id: "goods", header: "Goods", size: 240, cell: ({ row }) => <ul>{row.original.lines.map((line) => <li key={line.exceptionId} className="break-words">{line.productName ?? "–"}
      <span className="text-xs text-muted-foreground"> · Batch {line.batchNumber ?? "–"} · {line.exceptionCode}</span></li>)}</ul> }),
    column.accessor(shipmentPacks, { id: "packs", header: "Packs", size: 80, cell: ({ row }) => formatCount(shipmentPacks(row.original)) }),
    column.accessor((row) => row.vehicle ?? "", { id: "vehicle", header: "Vehicle / driver", size: 150, cell: ({ row }) => <div>{row.original.vehicle ?? "–"}<div className="text-xs text-muted-foreground">{row.original.driverName} {row.original.driverPhone}</div></div> }),
    column.accessor("status", { header: "Status", size: 120, cell: ({ row }) => <div><Badge variant={row.original.status === 0 ? "secondary" : "default"}>{shipmentStatuses[row.original.status] ?? "–"}</Badge>
      <div className="mt-0.5 text-xs text-muted-foreground">{formatDate(row.original.deliveredAt ?? row.original.dispatchedAt ?? row.original.loadedAt)}</div></div> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => {
      const shipment = row.original; const choose = (kind: Action["kind"]) => () => setAction({ kind, shipment });
      return <TableMenu label={`Actions for ${shipment.waybillCode ?? shipment.code}`} items={[
        { id: "print", label: "Print waybill", icon: Printer, require: exceptionKeys.view, onSelect: choose("print") },
        shipment.status === 0 && { id: "dispatch", label: "Dispatch", icon: Send, require: shippingKeys.dispatch, onSelect: choose("dispatch") },
        shipment.status === 1 && { id: "deliver", label: "Record delivery", icon: ClipboardCheck, require: shippingKeys.deliver, onSelect: choose("deliver") },
        shipment.status === 0 && { id: "unload", label: "Unload vehicle", icon: Undo2, destructive: true, require: shippingKeys.unload, onSelect: choose("unload") },
      ]} />;
    } }),
  ]), []);
  const close = () => setAction(null);
  const shipment = action?.shipment;
  return <>
    <ServerDataTable label="Goods sent back" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned waybills the app could not read." : null}
      emptyTitle={search.trim() ? "Nothing matches this search" : "Nothing has been loaded back to a customer"} emptyDescription="Load goods that are ready to send back from their record." />
    {action?.kind === "print" && shipment ? <ReturnWaybillPrint shipment={shipment} onClose={close} /> : null}
    {action?.kind === "deliver" && shipment ? <DeliveryDialog shipment={shipment} onClose={close} /> : null}
    {action?.kind === "dispatch" && shipment ? <ConfirmActionDialog title={`Dispatch ${shipment.waybillCode ?? shipment.code}?`} destructive={false} require={shippingKeys.dispatch} confirmLabel="Dispatch" busyLabel="Dispatching…" onClose={close}
      description={`${formatCount(shipmentPacks(shipment))} packs leave restricted stock for ${shipment.customerName ?? "the customer"}, with no new charge. This cannot be undone.`}
      onConfirm={async () => { const result = await dispatch({ ...exceptionAudit, id: shipment.id }); return "error" in result ? apiErrorMessage(result.error) : null; }} /> : null}
    {action?.kind === "unload" && shipment ? <ReasonDialog title={`Unload ${shipment.code}?`} label="Reason" maxLength={500} confirmLabel="Unload vehicle" busyLabel="Unloading…" require={shippingKeys.unload} onClose={close}
      description={`${formatCount(shipmentPacks(shipment))} packs come off ${shipment.vehicle ?? "the vehicle"} and can be loaded again. Waybill ${shipment.waybillCode ?? ""} is withdrawn.`}
      onConfirm={async (reason) => { const result = await unload({ ...exceptionAudit, id: shipment.id, domainEntitiesFinishedGoodsUnloadReturnedGoodsRequest: { reason } }); return "error" in result ? apiErrorMessage(result.error) : null; }} /> : null}
  </>;
}
