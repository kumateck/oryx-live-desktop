import { useMemo, useState } from "react";
import { Check, Pencil, Settings2, Undo2, UserX, X } from "lucide-react";
import { useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { ConfirmActionDialog, DropdownButton, ReasonDialog, TableMenu, TableMenuHeader, type ActionEntry } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { send, writtenDay } from "@/shared/hr/hr-records";
import { leaverPermissions as keys, leaversApi, leaverSchema, LeaverStatus, leaverStatuses, leavingReasons, type Leaver, type LeaverItem } from "@/shared/hr/leavers-api";
import { RecordProblem, RecordText } from "@/shared/hr/record-problem";
import { PageHeader } from "@/shared/navigation/page-header";
import { money } from "@/shared/payroll/money";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { ClearItemDialog, EditLeaverDialog } from "./leaver-dialogs";
import { leaversRoot } from "./leavers-page";

const list = { label: "Leavers", to: leaversRoot };
const column = dataTableColumns<LeaverItem>();

/** Why the record cannot be completed yet, or null. The server checks the same. */
export function completionBlock(leaver: Leaver, today: Date): string | null {
  const waiting = leaver.checklist.filter((item) => !item.notApplicable && item.clearedAt === null).length;
  const last = writtenDay(leaver.lastDay);
  if (last && last > today) return `You can complete this from ${formatDate(leaver.lastDay) ?? "the last day"}, their last day.`;
  if (waiting) return `${waiting} ${waiting === 1 ? "line is" : "lines are"} not signed off yet.`;
  return leaver.details && leaver.details.leaveDaysToPay === null ? "Enter how many unused leave days are paid, or 0." : null;
}

function LeaverView({ leaver }: { leaver: Leaver }) {
  const [complete] = leaversApi.useCompleteLeaverMutation();
  const [cancel] = leaversApi.useCancelLeaverMutation();
  const completing = usePermissionAction(keys.complete), editing = usePermissionAction(keys.edit);
  const [dialog, setDialog] = useState<"edit" | "complete" | "cancel" | LeaverItem | null>(null);
  const { details } = leaver, open = leaver.status === LeaverStatus.Open, close = () => setDialog(null);
  const block = open && details ? completionBlock(leaver, new Date()) : null;
  const actions: ActionEntry[] = !open || !details ? [] : [
    ...(block ? [] : [{ id: "complete", label: "Complete", icon: UserX, require: keys.complete, onSelect: () => setDialog("complete") }]),
    { id: "edit", label: "Edit", icon: Pencil, require: keys.edit, onSelect: () => setDialog("edit") },
    { id: "cancel", label: "They are staying", icon: X, require: keys.edit, separated: true, onSelect: () => setDialog("cancel") }];
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "To return or sign off", cell: ({ row }) => <span className="font-medium break-words">{row.original.name}</span> }),
    column.accessor((row) => row.department ?? "Human resources", { id: "department", header: "Signed off by", size: 180 }),
    column.accessor((row) => row.notApplicable ? "Not applicable" : row.clearedAt ? "Signed off" : "Waiting", { id: "state", header: "Status", size: 220, cell: ({ row, getValue }) => <span className="space-y-1"><Badge variant={row.original.clearedAt ? "outline" : "secondary"}>{getValue()}</Badge>
      {row.original.clearedAt ? <span className="block break-words text-muted-foreground">{[row.original.clearedBy, formatDateTime(row.original.clearedAt)].filter(Boolean).join(", ")}</span> : null}</span> }),
    column.accessor((row) => row.note ?? "", { id: "note", header: "Note" }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={open && !row.original.notApplicable && row.original.isMine
      ? [{ id: "clear", label: row.original.clearedAt ? "Take back sign-off" : "Sign off", icon: row.original.clearedAt ? Undo2 : Check, require: keys.clear, onSelect: () => setDialog(row.original) }] : []} /> }),
  ]), [open]);
  return <section className="page-fill">
    <PageHeader title={leaver.employeeName} crumbs={[list, { label: leaver.employeeName }]} actions={actions.length ? <DropdownButton label="Leaver actions" icon={Settings2} items={actions} /> : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={open ? "secondary" : "outline"}>{leaverStatuses[leaver.status]}</Badge>{block ? <p className="text-muted-foreground">{block}</p> : null}</div>
    <KeyFacts>
      <KeyFact label="Position" value={leaver.designation ?? "Not assigned"} note={leaver.department} /><KeyFact label="Last day" value={formatDate(leaver.lastDay) ?? "Not recorded"} note={details ? `Notice given ${formatDate(details.noticeDate) ?? ""}` : null} />
      <KeyFact label="Signed off" value={leaver.items ? `${leaver.cleared} of ${leaver.items}` : leaver.checklist.length ? "None required" : "No checklist"} />
      {details ? <><KeyFact label="Reason" value={leavingReasons[details.reason] ?? "Not recorded"} /><KeyFact label="Unused leave" value={`${details.leaveLeft} days`} note={details.leaveDaysToPay === null ? "Days to pay not entered" : `${details.leaveDaysToPay} days to pay`} />{details.loanLeft > 0 ? <KeyFact label="Staff loans" value={money(details.loanLeft)} note="Still owed (GHS). Take it from final pay on the loan." /> : null}</> : null}
    </KeyFacts>
    <section className="min-w-0 space-y-2"><h2 className="text-sm font-semibold">Checklist</h2>
      {leaver.checklist.length ? <ListDataTable label="Checklist" columns={columns} rows={leaver.checklist} getRowId={(row) => row.id} /> : <p className="text-sm text-muted-foreground">The checklist was empty when this was recorded.</p>}</section>
    {details ? <div className="grid min-w-0 gap-4 md:grid-cols-2"><RecordText title="Final pay" text={details.finalPayNote} /><RecordText title="Note" text={details.note} />
      {details.cancelReason ? <RecordText title="Why they stayed" text={details.cancelReason} /> : null}{details.closedAt ? <RecordText title="Closed by" text={[details.closedBy, formatDateTime(details.closedAt)].filter(Boolean).join(", ")} /> : null}</div> : null}
    {dialog === "edit" && details ? <EditLeaverDialog leaver={leaver} details={details} onClose={close} /> : null}
    {dialog === "complete" ? <ConfirmActionDialog require={keys.complete} title={`Complete the leaving of ${leaver.employeeName}?`} description="They become inactive from their last day, their contract closes, and they are signed out and can no longer sign in." confirmLabel="Complete" busyLabel="Completing…" onClose={close}
      onConfirm={() => send(completing.check, () => complete(leaver.id), "Leaver completed")} /> : null}
    {dialog === "cancel" ? <ReasonDialog require={keys.edit} title={`${leaver.employeeName} is staying?`} description="The process stops and stays on record. Nothing changes on their employee record." label="Reason" confirmLabel="Stop the process" busyLabel="Stopping…" onClose={close}
      onConfirm={(reason) => send(editing.check, () => cancel({ id: leaver.id, reason }), "Process stopped")} /> : null}
    {dialog !== null && typeof dialog === "object" ? <ClearItemDialog leaver={leaver} item={dialog} onClose={close} /> : null}
  </section>;
}

export function LeaverPage() {
  const { id } = useParams();
  const query = leaversApi.useLeaverQuery(id ?? "", { skip: !id });
  const parsed = useMemo(() => query.currentData ? leaverSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading leaver" groups={2} />;
  if (parsed?.success) return <LeaverView leaver={parsed.data} />;
  return <RecordProblem title="Leaver" list={list} message={!id ? "The leaver is missing from the address." : query.error ? apiErrorMessage(query.error) : "The server returned a leaver the app could not read."} onRetry={id ? () => { void query.refetch(); } : undefined} />;
}
