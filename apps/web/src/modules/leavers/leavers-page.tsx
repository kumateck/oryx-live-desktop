import { useMemo, useState } from "react";
import { Eye, Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { leaverPermissions as keys, leaversApi, leaversSchema, LeaverStatus, leaverStatuses, type LeaverRow } from "@/shared/hr/leavers-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { StartLeaverDialog } from "./leaver-dialogs";

export const leaversRoot = "/hr/leavers";
const column = dataTableColumns<LeaverRow>();
const none: LeaverRow[] = [];
const columns = column.columns([
  column.accessor("employeeName", { header: "Employee", enableSorting: false, cell: ({ row }) => <span className="break-words"><span className="font-medium">{row.original.employeeName}</span>{row.original.staffNumber ? <span className="block text-muted-foreground">{row.original.staffNumber}</span> : null}</span> }),
  column.accessor((row) => row.department ?? "", { id: "department", header: "Department", enableSorting: false }),
  column.accessor((row) => formatDate(row.lastDay) ?? "", { id: "last", header: "Last day", size: 140, enableSorting: false }),
  column.accessor((row) => row.items ? `${row.cleared} of ${row.items}` : "No checklist", { id: "cleared", header: "Signed off", size: 130, enableSorting: false }),
  column.accessor((row) => leaverStatuses[row.status] ?? "Unknown", { id: "status", header: "Status", size: 130, enableSorting: false, cell: ({ row }) => <Badge variant={row.original.status === LeaverStatus.Open ? "secondary" : "outline"}>{leaverStatuses[row.original.status]}</Badge> }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.employeeName}`}
    items={[{ id: "open", label: "Open", icon: Eye, to: `${leaversRoot}/${encodeURIComponent(row.original.id)}`, require: keys.view }]} /> }),
]);

/** People who are leaving, and those who left through this process. */
export function LeaversPage() {
  const navigate = useNavigate();
  const search = usePageSearch("leavers");
  const [everyone, setEveryone] = useState(false);
  const [starting, setStarting] = useState(false);
  const table = useServerTable({ resetKey: `${search}|${String(everyone)}` });
  const query = leaversApi.useLeaversQuery({ page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(everyone ? {} : { status: LeaverStatus.Open }) });
  const parsed = useMemo(() => query.currentData ? leaversSchema.safeParse(query.currentData.data) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : none;
  return <section className="page-fill">
    <PageHeader title="Leavers" crumbs={[{ label: "Human resources" }, { label: "Leavers" }]} actions={<>
      <div role="group" aria-label="Leavers shown" className="flex gap-1">
        <Button size="sm" variant={everyone ? "ghost" : "secondary"} aria-pressed={!everyone} onClick={() => setEveryone(false)}>Leaving now</Button>
        <Button size="sm" variant={everyone ? "secondary" : "ghost"} aria-pressed={everyone} onClick={() => setEveryone(true)}>All leavers</Button></div>
      <PermissionGuard require={keys.add}><Button type="button" size="sm" onClick={() => setStarting(true)}><Plus />Someone is leaving</Button></PermissionGuard></>} />
    <ServerDataTable label="Leavers" columns={columns} rows={rows} getRowId={(row) => row.id} {...pageMeta(query.currentData, table, rows.length)} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned leavers the app could not read." : null} onRetry={() => { void query.refetch(); }}
      onRowOpen={(row) => { void navigate(`${leaversRoot}/${encodeURIComponent(row.id)}`); }}
      emptyTitle={everyone ? "No leavers" : "Nobody is leaving"} emptyDescription="Record someone who gave notice to start their checklist." />
    {starting ? <StartLeaverDialog onClose={() => setStarting(false)} /> : null}
  </section>;
}
