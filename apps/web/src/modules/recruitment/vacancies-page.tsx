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
import { recruitmentApi, vacanciesSchema, vacancyPermissions as keys, VacancyStatus, vacancyStatuses, type Vacancy } from "@/shared/hr/recruitment-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { VacancyDialog } from "./vacancy-dialog";

export const recruitmentRoot = "/hr/recruitment";
const column = dataTableColumns<Vacancy>();
const none: Vacancy[] = [];
const columns = column.columns([
  column.accessor("designation", { header: "Position", enableSorting: false, cell: ({ row }) => <span className="font-medium break-words">{row.original.designation}</span> }),
  column.accessor((row) => row.department ?? "", { id: "department", header: "Department", enableSorting: false }),
  column.accessor((row) => `${row.hired} of ${row.positions}`, { id: "hired", header: "Hired", size: 100, enableSorting: false }),
  column.accessor("candidates", { header: "Candidates", size: 110, enableSorting: false }),
  column.accessor((row) => formatDate(row.neededBy) ?? "", { id: "needed", header: "Needed by", size: 130, enableSorting: false }),
  column.accessor((row) => formatDate(row.closingDate) ?? "Stays open", { id: "closes", header: "Applications close", size: 150, enableSorting: false }),
  column.accessor((row) => vacancyStatuses[row.status] ?? "Unknown", { id: "status", header: "Status", size: 110, enableSorting: false, cell: ({ row }) => <Badge variant={row.original.status === VacancyStatus.Open ? "secondary" : "outline"}>{vacancyStatuses[row.original.status]}</Badge> }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.designation}`}
    items={[{ id: "open", label: "Open", icon: Eye, to: `${recruitmentRoot}/${encodeURIComponent(row.original.id)}`, require: keys.view }]} /> }),
]);

/** Positions being filled, each from an approved staff requisition. */
export function VacanciesPage() {
  const navigate = useNavigate();
  const search = usePageSearch("vacancies");
  const [all, setAll] = useState(false);
  const [opening, setOpening] = useState(false);
  const table = useServerTable({ resetKey: `${search}|${String(all)}` });
  const query = recruitmentApi.useVacanciesQuery({ page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(all ? {} : { status: VacancyStatus.Open }) });
  const parsed = useMemo(() => query.currentData ? vacanciesSchema.safeParse(query.currentData.data) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : none;
  return <section className="page-fill">
    <PageHeader title="Recruitment" crumbs={[{ label: "Human resources" }, { label: "Recruitment" }]} actions={<>
      <div role="group" aria-label="Vacancies shown" className="flex gap-1">
        <Button size="sm" variant={all ? "ghost" : "secondary"} aria-pressed={!all} onClick={() => setAll(false)}>Open vacancies</Button>
        <Button size="sm" variant={all ? "secondary" : "ghost"} aria-pressed={all} onClick={() => setAll(true)}>All vacancies</Button></div>
      <PermissionGuard require={keys.add}><Button type="button" size="sm" onClick={() => setOpening(true)}><Plus />Open a vacancy</Button></PermissionGuard></>} />
    <ServerDataTable label="Vacancies" columns={columns} rows={rows} getRowId={(row) => row.id} {...pageMeta(query.currentData, table, rows.length)} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned vacancies the app could not read." : null} onRetry={() => { void query.refetch(); }}
      onRowOpen={(row) => { void navigate(`${recruitmentRoot}/${encodeURIComponent(row.id)}`); }}
      emptyTitle={all ? "No vacancies" : "No open vacancies"} emptyDescription="Open one from an approved staff requisition." />
    {opening ? <VacancyDialog vacancy={null} onClose={() => setOpening(false)} /> : null}
  </section>;
}
