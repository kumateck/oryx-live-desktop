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
import { CaseKind, caseKinds, caseOutcomes, CaseStatus, caseStatuses, staffCasePermissions as keys, staffCasesApi, staffCasesSchema, type StaffCaseRow } from "@/shared/hr/staff-cases-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { CaseDialog } from "./case-dialog";

export const casesRoot = "/hr/staff-cases";
const column = dataTableColumns<StaffCaseRow>();
const none: StaffCaseRow[] = [];
const columns = column.columns([
  column.accessor("title", { header: "Case", enableSorting: false, cell: ({ row }) => <span className="font-medium break-words">{row.original.title}</span> }),
  column.accessor((row) => caseKinds[row.kind] ?? "Unknown", { id: "kind", header: "Kind", size: 110, enableSorting: false }),
  column.accessor("employeeName", { header: "Employee", enableSorting: false, cell: ({ row }) => <span className="break-words">{row.original.employeeName}{row.original.staffNumber ? <span className="block text-muted-foreground">{row.original.staffNumber}</span> : null}</span> }),
  column.accessor((row) => row.department ?? "", { id: "department", header: "Department", enableSorting: false }),
  column.accessor((row) => formatDate(row.happenedOn) ?? "", { id: "happened", header: "Happened on", size: 130, enableSorting: false }),
  column.accessor((row) => caseStatuses[row.status] ?? "Unknown", { id: "status", header: "Status", size: 150, enableSorting: false, cell: ({ row }) => <Badge variant={row.original.status === CaseStatus.Closed ? "outline" : "secondary"}>{caseStatuses[row.original.status]}</Badge> }),
  column.accessor((row) => row.outcome === null ? "" : caseOutcomes[row.outcome] ?? "Unknown", { id: "outcome", header: "Outcome", size: 170, enableSorting: false }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.title}`}
    items={[{ id: "open", label: "Open", icon: Eye, to: `${casesRoot}/${encodeURIComponent(row.original.id)}`, require: keys.view }]} /> }),
]);
const shown = [{ label: "All cases", kind: null }, { label: "Discipline", kind: CaseKind.Discipline }, { label: "Grievances", kind: CaseKind.Grievance }];

/** Discipline cases and grievances. The server leaves out any that name the signed-in person. */
export function StaffCasesPage() {
  const navigate = useNavigate();
  const search = usePageSearch("cases");
  const [kind, setKind] = useState<CaseKind | null>(null);
  const [opening, setOpening] = useState(false);
  const table = useServerTable({ resetKey: `${search}|${kind ?? "all"}` });
  const query = staffCasesApi.useStaffCasesQuery({ page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(kind === null ? {} : { kind }) });
  const parsed = useMemo(() => query.currentData ? staffCasesSchema.safeParse(query.currentData.data) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : none;
  return <section className="page-fill">
    <PageHeader title="Discipline and grievances" crumbs={[{ label: "Human resources" }, { label: "Discipline and grievances" }]} actions={<>
      <div role="group" aria-label="Cases shown" className="flex gap-1">{shown.map((item) => <Button key={item.label} size="sm" variant={kind === item.kind ? "secondary" : "ghost"} aria-pressed={kind === item.kind} onClick={() => setKind(item.kind)}>{item.label}</Button>)}</div>
      <PermissionGuard require={keys.add}><Button type="button" size="sm" onClick={() => setOpening(true)}><Plus />Open a case</Button></PermissionGuard></>} />
    <ServerDataTable label="Discipline and grievances" columns={columns} rows={rows} getRowId={(row) => row.id} {...pageMeta(query.currentData, table, rows.length)} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned cases the app could not read." : null} onRetry={() => { void query.refetch(); }}
      onRowOpen={(row) => { void navigate(`${casesRoot}/${encodeURIComponent(row.id)}`); }} emptyTitle="No cases" emptyDescription="Discipline cases and grievances are listed here." />
    {opening ? <CaseDialog item={null} onClose={() => setOpening(false)} /> : null}
  </section>;
}
