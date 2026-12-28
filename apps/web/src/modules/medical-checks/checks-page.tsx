import { useMemo, useState } from "react";
import { ClipboardPlus, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { send } from "@/shared/hr/hr-records";
import { MedicalDue, MedicalResult, checksPageSchema, duePageSchema, medicalChecksApi, medicalDueLabels, medicalPermissions as keys, medicalResultLabels, type MedicalCheck, type MedicalDueRow } from "@/shared/hr/medical-checks-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { EditCheckDialog, RecordCheckDialog } from "./check-dialog";

type View = "due" | "results";
const tabs: readonly TabItem<View>[] = [{ id: "due", label: "Who needs a check" }, { id: "results", label: "Results" }];
const Person = ({ row }: { row: Pick<MedicalCheck, "employeeName" | "staffNumber" | "department"> }) => <span className="break-words"><span className="font-medium">{row.employeeName}</span><span className="block text-muted-foreground">{[row.staffNumber, row.department].filter(Boolean).join(" · ")}</span></span>;

const dueColumn = dataTableColumns<MedicalDueRow>();
const dueColumnsFor = (record: (row: MedicalDueRow) => void) => dueColumn.columns([
  dueColumn.accessor("employeeName", { header: "Employee", enableSorting: false, cell: ({ row }) => <Person row={row.original} /> }),
  dueColumn.accessor("checkName", { header: "Check", enableSorting: false }),
  dueColumn.accessor((row) => medicalDueLabels[row.state], { id: "state", header: "Status", size: 170, enableSorting: false, cell: ({ row }) => <span><Badge variant={row.original.state === MedicalDue.DueSoon ? "outline" : "destructive"}>{medicalDueLabels[row.original.state]}</Badge>
    {row.original.dueOn ? <span className="block text-muted-foreground">{formatDate(row.original.dueOn)}</span> : null}</span> }),
  dueColumn.accessor((row) => formatDate(row.lastCheckedOn) ?? "–", { id: "last", header: "Last check", size: 190, enableSorting: false, cell: ({ row }) => <span>{formatDate(row.original.lastCheckedOn) ?? "–"}{row.original.lastResult === null ? null : <span className="block text-muted-foreground">{medicalResultLabels[row.original.lastResult]}</span>}</span> }),
  dueColumn.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.employeeName}, ${row.original.checkName}`}
    items={row.original.isMine ? [] : [{ id: "record", label: "Record check", icon: ClipboardPlus, require: keys.add, onSelect: () => record(row.original) }]} /> }),
]);
function DueList() {
  const search = usePageSearch("people");
  const table = useServerTable({ resetKey: search });
  const [recording, setRecording] = useState<MedicalDueRow | null>(null);
  const query = medicalChecksApi.useMedicalChecksDueQuery({ page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}) });
  const parsed = useMemo(() => query.currentData ? duePageSchema.safeParse(query.currentData) : null, [query.currentData]);
  const page = parsed?.success ? parsed.data : undefined, rows = page?.data ?? [];
  const columns = useMemo(() => dueColumnsFor(setRecording), []);
  return <><ServerDataTable label="Who needs a check" columns={columns} rows={rows} getRowId={(row) => `${row.employeeId}:${row.medicalCheckTypeId}`} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(page, table, rows.length).totalRows}
    onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned checks the app could not read." : null} onRetry={() => { void query.refetch(); }}
    emptyTitle="Nobody needs a check now" emptyDescription="People appear here when a check was never done, is overdue or is due soon. Set the checks in Medical check types." />
    {recording ? <RecordCheckDialog from={recording} onClose={() => setRecording(null)} /> : null}</>;
}

const column = dataTableColumns<MedicalCheck>();
interface Choice { check: MedicalCheck; remove: boolean }
const columnsFor = (choose: (choice: Choice) => void) => column.columns([
  column.accessor("employeeName", { header: "Employee", enableSorting: false, cell: ({ row }) => <Person row={row.original} /> }),
  column.accessor("checkName", { header: "Check", enableSorting: false, cell: ({ row }) => <span className="break-words">{row.original.checkName}<span className="block text-muted-foreground">{[formatDate(row.original.checkedOn), row.original.provider].filter(Boolean).join(" · ")}</span></span> }),
  column.accessor((row) => medicalResultLabels[row.result], { id: "result", header: "Result", enableSorting: false, cell: ({ row }) => <span className="break-words"><Badge variant={row.original.result === MedicalResult.NotFit ? "destructive" : row.original.result === MedicalResult.Fit ? "outline" : "secondary"}>{medicalResultLabels[row.original.result]}</Badge>
    {row.original.limits ? <span className="block">{row.original.limits}</span> : null}{row.original.note ? <span className="block text-muted-foreground">{row.original.note}</span> : null}</span> }),
  column.accessor((row) => formatDate(row.nextDueOn) ?? "None", { id: "next", header: "Next check", size: 130, enableSorting: false }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.employeeName}, ${row.original.checkName}`} items={row.original.isMine ? [] : [
    { id: "edit", label: "Edit", icon: Pencil, require: keys.edit, onSelect: () => choose({ check: row.original, remove: false }) },
    { id: "delete", label: "Delete", icon: Trash2, require: keys.remove, destructive: true, separated: true, onSelect: () => choose({ check: row.original, remove: true }) }]} /> }),
]);
function Results() {
  const search = usePageSearch("people");
  const table = useServerTable({ resetKey: search });
  const [remove] = medicalChecksApi.useDeleteMedicalCheckMutation();
  const removal = usePermissionAction(keys.remove);
  const [choice, setChoice] = useState<Choice | null>(null);
  const query = medicalChecksApi.useMedicalChecksQuery({ page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}) });
  const parsed = useMemo(() => query.currentData ? checksPageSchema.safeParse(query.currentData) : null, [query.currentData]);
  const page = parsed?.success ? parsed.data : undefined, rows = page?.data ?? [];
  const columns = useMemo(() => columnsFor(setChoice), []);
  return <><ServerDataTable label="Medical check results" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(page, table, rows.length).totalRows}
    onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned results the app could not read." : null} onRetry={() => { void query.refetch(); }}
    emptyTitle="No results" emptyDescription="Record a check to see it here." />
    {choice && !choice.remove ? <EditCheckDialog check={choice.check} onClose={() => setChoice(null)} /> : null}
    {choice?.remove ? <ConfirmActionDialog require={keys.remove} title={`Delete the ${choice.check.checkName} of ${choice.check.employeeName}?`} description="Use this for a result recorded by mistake. The check before it counts again." confirmLabel="Delete result" busyLabel="Deleting…" onClose={() => setChoice(null)}
      onConfirm={() => send(removal.check, () => remove(choice.check.id), "Result deleted")} /> : null}</>;
}

/** Whether staff are fit for their work, and who must be checked again. */
export function MedicalChecksPage() {
  const [view, setView] = useTabParam(tabs, "due");
  const [adding, setAdding] = useState(false);
  return <section className="page-fill">
    <PageHeader title="Medical checks" crumbs={[]} actions={<PermissionGuard require={keys.add}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />Record a check</Button></PermissionGuard>} />
    <Tabs label="Medical checks" tabs={tabs} active={view} onSelect={setView}>{view === "due" ? <DueList /> : <Results />}</Tabs>
    {adding ? <RecordCheckDialog from={null} onClose={() => setAdding(false)} /> : null}
  </section>;
}
