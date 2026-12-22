import { useMemo, useState } from "react";
import { Eye, FileText, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { useGetApiV1ShippingLoadingRecordsQuery, usePutApiV1ShippingLoadingRecordsByIdUnloadMutation } from "../api/shipping-api";
import { loadingRecordsSchema, shippingAudit, shippingKeys, type LoadingRecord } from "../lib/shipping";
import { LoadingRecordDetails } from "./loading-record-details";
import { WaybillDialog } from "./waybill-dialog";

const column = dataTableColumns<LoadingRecord>();

/** Tab 2: completed loading records with their vehicle and container, and whether a waybill has been issued. */
export function LoadingRecordsTab({ search }: { search: string }) {
  const table = useServerTable({ pageSize: 30, resetKey: search });
  const query = useGetApiV1ShippingLoadingRecordsQuery({ ...shippingAudit, page: table.page, pageSize: table.pageSize, ...(search.trim() ? { searchQuery: search } : {}) });
  const parsed = useMemo(() => query.data ? loadingRecordsSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  const [viewing, setViewing] = useState<LoadingRecord | null>(null);
  const [unloading, setUnloading] = useState<LoadingRecord | null>(null);
  const [unload] = usePutApiV1ShippingLoadingRecordsByIdUnloadMutation();
  const [issuing, setIssuing] = useState<LoadingRecord | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor((row) => row.code ?? "", { id: "code", header: "Loading record", size: 150, cell: ({ row }) => <span className="font-medium">{row.original.code}
      <span className="block text-xs font-normal text-muted-foreground">{row.original.commercialTransactionCode}</span></span> }),
    column.accessor((row) => row.customerName ?? "", { id: "customer", header: "Customer", cell: ({ row }) => row.original.customerName ?? "–" }),
    column.accessor((row) => row.vehicle ?? "", { id: "vehicle", header: "Vehicle / container", cell: ({ row }) => <span>{row.original.vehicle ?? "–"}
      <span className="block text-xs text-muted-foreground">{row.original.containerReference ?? "No container"}</span></span> }),
    column.accessor((row) => row.driverName ?? "", { id: "driver", header: "Driver", cell: ({ row }) => <span>{row.original.driverName ?? "–"}
      <span className="block text-xs text-muted-foreground">{row.original.driverPhone ?? ""}</span></span> }),
    column.accessor((row) => row.loadingSupervisorName ?? "", { id: "supervisor", header: "Supervisor", cell: ({ row }) => row.original.loadingSupervisorName ?? "–" }),
    column.accessor("totalLoaded", { header: "Packs loaded", size: 120, cell: ({ row }) => <span className="tabular-nums">{row.original.totalLoaded.toLocaleString()}</span> }),
    column.accessor((row) => row.completedAt ?? "", { id: "completed", header: "Completed", size: 120, cell: ({ row }) => formatDate(row.original.completedAt) ?? "–" }),
    column.accessor((row) => row.status ?? "", { id: "status", header: "Status", size: 140, cell: ({ row }) => <span className="flex flex-col items-start gap-1"><Badge variant={row.original.waybillCode ? "default" : "secondary"}>
      {row.original.waybillCode ? `Waybill ${row.original.waybillCode}` : row.original.status ?? "Loaded"}</Badge>
      {row.original.orderApproved ? null : <span className="text-xs text-muted-foreground">Order not approved yet</span>}</span> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.code ?? "loading record"}`} items={[
      { id: "view", label: "View batches", icon: Eye, onSelect: () => setViewing(row.original) },
      // The waybill waits for the order's approval; a record that only sent damaged packs back has nothing to put on one.
      row.original.orderApproved && !row.original.waybillCode && row.original.totalLoaded > 0 && { id: "waybill", label: "Generate Waybill", icon: FileText, require: shippingKeys.waybill, onSelect: () => setIssuing(row.original) },
      !row.original.dispatched && row.original.totalLoaded > 0 && { id: "unload", label: "Unload vehicle", icon: Undo2, destructive: true, require: shippingKeys.unload, onSelect: () => setUnloading(row.original) },
    ]} /> }),
  ]), []);
  return <>
    <ServerDataTable label="Loading records" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows}
      onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      onRetry={() => void query.refetch()} onRowOpen={setViewing}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned loading records the app could not read." : null}
      emptyTitle={search.trim() ? "Nothing matches this search" : "No loading records"} emptyDescription="Create one from a transaction ready for loading." />
    {viewing ? <LoadingRecordDetails record={viewing} onClose={() => setViewing(null)} /> : null}
    {unloading ? <ReasonDialog title={`Unload ${unloading.code ?? "vehicle"}?`} label="Reason" maxLength={500} confirmLabel="Unload vehicle" busyLabel="Unloading…" require={shippingKeys.unload}
      description={`${unloading.totalLoaded.toLocaleString()} packs come off ${unloading.vehicle ?? "the vehicle"} and can be loaded again.${unloading.waybillCode ? ` Waybill ${unloading.waybillCode} is withdrawn.` : ""}`}
      onClose={() => setUnloading(null)} onConfirm={async (reason) => {
        const result = await unload({ ...shippingAudit, id: unloading.id, domainEntitiesShippingUnloadRequest: { reason } });
        return "error" in result ? apiErrorMessage(result.error) : null;
      }} /> : null}
    {issuing ? <WaybillDialog record={issuing} onClose={() => setIssuing(null)} /> : null}
  </>;
}
