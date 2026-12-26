import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { DetailChangeLines } from "@/shared/hr/detail-change-lines";
import { DetailStatus, changesPageSchema, decisionRules, detailChangesApi, detailKindLabels, type DetailChange } from "@/shared/hr/detail-changes-api";
import { send } from "@/shared/hr/hr-records";
import { PageHeader } from "@/shared/navigation/page-header";
import { ApproveDialog } from "./approve-dialog";

type View = "waiting" | "approved" | "rejected" | "withdrawn";
const tabs: readonly TabItem<View>[] = [{ id: "waiting", label: "Waiting" }, { id: "approved", label: "Approved" }, { id: "rejected", label: "Rejected" }, { id: "withdrawn", label: "Taken back" }];
const statusOf: Record<View, DetailStatus> = { waiting: DetailStatus.Waiting, approved: DetailStatus.Approved, rejected: DetailStatus.Rejected, withdrawn: DetailStatus.Withdrawn };
interface Decision { change: DetailChange; approve: boolean }

const column = dataTableColumns<DetailChange>();
const columnsFor = (waiting: boolean, decide: (decision: Decision) => void) => column.columns([
  column.accessor("staffName", { header: "Employee", size: 170, enableSorting: false, cell: ({ row }) => <span className="break-words"><span className="font-medium">{row.original.staffName}</span><span className="block text-muted-foreground">{[row.original.staffNumber, row.original.department].filter(Boolean).join(" · ")}</span>{waiting && row.original.isMine ? <span className="block text-xs">Yours: somebody else decides</span> : null}</span> }),
  column.accessor((row) => detailKindLabels[row.kind], { id: "kind", header: "Request", size: 180, enableSorting: false, cell: ({ row }) => <span className="break-words">{detailKindLabels[row.original.kind]}<span className="block text-muted-foreground">{formatDateTime(row.original.requestedAt)}</span></span> }),
  column.display({ id: "changes", header: "Changes", size: 290, cell: ({ row }) => <DetailChangeLines change={row.original} /> }),
  column.accessor((row) => row.reason ?? "", { id: "reason", header: "Reason", size: 150, enableSorting: false, cell: ({ row }) => <span className="break-words">{row.original.reason ?? "–"}</span> }),
  ...(waiting ? [column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => row.original.isMine ? null
    : <TableMenu label={`Actions for ${row.original.staffName}, ${detailKindLabels[row.original.kind].toLowerCase()}`} items={[
      { id: "approve", label: "Approve", icon: Check, require: decisionRules[row.original.kind].approve, onSelect: () => decide({ change: row.original, approve: true }) },
      { id: "reject", label: "Reject", icon: X, destructive: true, require: decisionRules[row.original.kind].reject, onSelect: () => decide({ change: row.original, approve: false }) }]} /> })]
    : [column.display({ id: "decision", header: "Decision", size: 190, cell: ({ row }) => <span className="break-words">{row.original.decidedBy ?? "–"}<span className="block text-muted-foreground">{row.original.decidedAt ? formatDateTime(row.original.decidedAt) : null}</span>{row.original.decisionNote ? <span className="block">{row.original.decisionNote}</span> : null}</span> })]),
]);

function RejectDialog({ change, onClose }: { change: DetailChange; onClose: () => void }) {
  const [decide] = detailChangesApi.useDecideDetailChangeMutation();
  const rule = decisionRules[change.kind].reject;
  const permission = usePermissionAction(rule);
  return <ReasonDialog title={`Reject for ${change.staffName}`} description="The record stays as it is, and the employee sees your reason." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={rule}
    onConfirm={(note) => send(permission.check, () => decide({ id: change.id, decision: "reject", note }), "Request rejected")} onClose={onClose} />;
}
function Changes({ view }: { view: View }) {
  const table = useServerTable({ resetKey: view });
  const [decision, setDecision] = useState<Decision | null>(null);
  const query = detailChangesApi.useDetailChangesQuery({ status: statusOf[view], page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.currentData ? changesPageSchema.safeParse(query.currentData) : null, [query.currentData]);
  const page = parsed?.success ? parsed.data : undefined;
  const rows = page?.data ?? [];
  const columns = useMemo(() => columnsFor(view === "waiting", setDecision), [view]);
  return <><ServerDataTable label="Requests to change details" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(page, table, rows.length).totalRows}
    onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned requests the app could not read." : null} onRetry={() => { void query.refetch(); }}
    emptyTitle={view === "waiting" ? "Nothing waits for a decision" : "No requests here"} emptyDescription="You see requests about the groups of details you may view." />
    {decision?.approve ? <ApproveDialog change={decision.change} onClose={() => setDecision(null)} /> : decision ? <RejectDialog change={decision.change} onClose={() => setDecision(null)} /> : null}</>;
}

/** What employees asked to change on their own records, for somebody else to approve or reject. */
export function DetailChangesPage() {
  const [view, setView] = useTabParam(tabs, "waiting");
  return <section className="page-fill">
    <PageHeader title="Requests to change details" crumbs={[{ label: "Human resources" }, { label: "Requests to change details" }]} />
    <Tabs label="Requests to change details" tabs={tabs} active={view} onSelect={setView}><Changes view={view} /></Tabs>
  </section>;
}
