import { useMemo, useState } from "react";
import { Eye, Plus } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { handoverApi, handoverPermissions as keys, handoversSchema, HandoverStatus, handoverStatuses, type HandoverRow } from "@/shared/shift-handover/handover-api";
import { shiftDay } from "@/shared/shifts/swap-api";

export const handoversRoot = "/production/shift-handovers";
const column = dataTableColumns<HandoverRow>();
const none: HandoverRow[] = [];
const columns = column.columns([
  column.accessor((row) => shiftDay(row.date), { id: "date", header: "Day", size: 150, enableSorting: false, cell: ({ row }) => <span className="font-medium">{shiftDay(row.original.date)}</span> }),
  column.accessor("departmentName", { header: "Department", enableSorting: false }),
  column.accessor("lineName", { header: "Line or room", enableSorting: false }),
  column.accessor((row) => `${row.outgoingShift} to ${row.incomingShift}`, { id: "shifts", header: "Shifts", enableSorting: false }),
  column.accessor("openBatches", { header: "Open batches", size: 120, enableSorting: false }),
  column.accessor((row) => row.handedOverBy ?? "", { id: "from", header: "Handed over by", enableSorting: false }),
  column.accessor((row) => row.receivedBy ?? "", { id: "to", header: "Received by", enableSorting: false }),
  column.accessor((row) => handoverStatuses[row.status] ?? "Unknown", { id: "status", header: "Status", size: 190, enableSorting: false, cell: ({ row }) => <Badge variant={row.original.status === HandoverStatus.HandedOver ? "secondary" : "outline"}>{handoverStatuses[row.original.status]}</Badge> }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.lineName}, ${shiftDay(row.original.date)}`}
    items={[{ id: "open", label: "Open", icon: Eye, to: `${handoversRoot}/${encodeURIComponent(row.original.id)}`, require: keys.view }]} /> }),
]);

/** What each shift left for the next, for the departments the signed-in person works with. */
export function ShiftHandoversPage() {
  const navigate = useNavigate();
  const [waiting, setWaiting] = useState(false);
  const table = useServerTable({ resetKey: waiting ? "waiting" : "all" });
  const query = handoverApi.useShiftHandoversQuery({ page: table.page, pageSize: table.pageSize, ...(waiting ? { status: HandoverStatus.HandedOver } : {}) });
  const parsed = useMemo(() => query.currentData ? handoversSchema.safeParse(query.currentData.data) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : none;
  return <section className="page-fill">
    <PageHeader title="Shift handovers" crumbs={[{ label: "Production" }, { label: "Shift handovers" }]} actions={<>
      <div role="group" aria-label="Handovers shown" className="flex gap-1">
        <Button size="sm" variant={waiting ? "ghost" : "secondary"} aria-pressed={!waiting} onClick={() => setWaiting(false)}>All handovers</Button>
        <Button size="sm" variant={waiting ? "secondary" : "ghost"} aria-pressed={waiting} onClick={() => setWaiting(true)}>Waiting to be received</Button></div>
      <PermissionGuard require={keys.write}><Button asChild size="sm"><Link to={`${handoversRoot}/new`}><Plus />New handover</Link></Button></PermissionGuard></>} />
    <ServerDataTable label="Shift handovers" columns={columns} rows={rows} getRowId={(row) => row.id} {...pageMeta(query.currentData, table, rows.length)} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned handovers the app could not read." : null} onRetry={() => { void query.refetch(); }}
      onRowOpen={(row) => { void navigate(`${handoversRoot}/${encodeURIComponent(row.id)}`); }}
      emptyTitle={waiting ? "No handovers waiting to be received" : "No shift handovers"} emptyDescription="The shift that is leaving writes a handover for the one coming in." />
  </section>;
}
