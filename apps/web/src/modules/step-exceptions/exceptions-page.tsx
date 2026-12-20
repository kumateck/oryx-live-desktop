import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { exceptionPermissions, ExceptionStatus, exceptionsSchema, exceptionStatuses, signingActionLabel, stepSigningApi, type StepException } from "@/shared/step-signing/step-signing-api";

const column = dataTableColumns<StepException>();
const none: StepException[] = [];

/** Batch steps signed, or waiting to be signed, by someone who was off shift or not trained. People decide on their own request only when the approval workflow names them. */
export function StepExceptionsPage() {
  const [all, setAll] = useState(false);
  const table = useServerTable({ resetKey: all ? "all" : "waiting" });
  const query = stepSigningApi.useStepExceptionsQuery({ page: table.page, pageSize: table.pageSize, ...(all ? {} : { status: ExceptionStatus.Waiting }) });
  const [decide] = stepSigningApi.useDecideStepExceptionMutation();
  const gate = usePermissionAction(exceptionPermissions.decide);
  const [choice, setChoice] = useState<{ item: StepException; decision: "approve" | "reject" } | null>(null);
  const parsed = useMemo(() => query.currentData ? exceptionsSchema.safeParse(query.currentData.data) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : none;
  const columns = useMemo(() => column.columns([
    column.accessor("person", { header: "Person", size: 160, enableSorting: false, cell: ({ row }) => <span className="font-medium break-words">{row.original.person}</span> }),
    column.accessor((row) => [row.productName, row.batchNumber].filter(Boolean).join(", batch ") || "Not recorded", { id: "batch", header: "Batch", enableSorting: false }),
    column.accessor((row) => `${signingActionLabel(row.action)}: ${row.stepName}`, { id: "step", header: "Step", enableSorting: false }),
    column.accessor("problems", { header: "Problem", enableSorting: false }),
    column.accessor("reason", { header: "Reason given", enableSorting: false }),
    column.accessor((row) => formatDateTime(row.createdAt) ?? "Not recorded", { id: "when", header: "When", size: 160, enableSorting: false }),
    column.accessor((row) => exceptionStatuses[row.status] ?? "Unknown", { id: "status", header: "Status", size: 190, enableSorting: false, cell: ({ row }) => <span className="space-y-1"><Badge variant={row.original.status === ExceptionStatus.Waiting ? "secondary" : "outline"}>{exceptionStatuses[row.original.status]}</Badge>
      {row.original.decidedBy ? <span className="block break-words text-muted-foreground">{row.original.decidedBy}{row.original.comment ? `: ${row.original.comment}` : ""}</span> : null}</span> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.person}`} items={row.original.status === ExceptionStatus.Waiting && !row.original.isOwn ? [
      { id: "approve", label: "Approve", icon: Check, require: exceptionPermissions.decide, onSelect: () => setChoice({ item: row.original, decision: "approve" }) },
      { id: "reject", label: "Refuse", icon: X, require: exceptionPermissions.decide, destructive: true, onSelect: () => setChoice({ item: row.original, decision: "reject" }) }] : []} /> }),
  ]), []);
  const send = async (comment: string | null): Promise<string | null> => {
    if (!choice) return null;
    const denied = gate.check();
    if (denied) return denied;
    const result = await decide({ id: choice.item.id, decision: choice.decision, comment });
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success(choice.decision === "approve" ? "Approval recorded" : "Exception refused");
    return null;
  };
  return <section className="page-fill">
    <PageHeader title="Step exceptions" crumbs={[{ label: "Production" }, { label: "Step exceptions" }]} actions={<div role="group" aria-label="Exceptions shown" className="flex gap-1">
      <Button size="sm" variant={all ? "ghost" : "secondary"} aria-pressed={!all} onClick={() => setAll(false)}>Waiting for a decision</Button>
      <Button size="sm" variant={all ? "secondary" : "ghost"} aria-pressed={all} onClick={() => setAll(true)}>All exceptions</Button></div>} />
    <ServerDataTable label="Step exceptions" columns={columns} rows={rows} getRowId={(row) => row.id} {...pageMeta(query.currentData, table, rows.length)} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned exceptions the app could not read." : null} onRetry={() => { void query.refetch(); }}
      emptyTitle={all ? "No step exceptions" : "No exceptions waiting for a decision"} emptyDescription="Steps signed by someone off shift or without current training are listed here." />
    {choice?.decision === "approve" ? <ConfirmActionDialog require={exceptionPermissions.decide} destructive={false} title="Approve this exception?" confirmLabel="Approve exception" busyLabel="Approving…" onClose={() => setChoice(null)} onConfirm={() => send(null)}
      description={`${choice.item.person} can sign "${choice.item.stepName}" once within the next 24 hours. ${choice.item.problems} Reason given: ${choice.item.reason}`} /> : null}
    {choice?.decision === "reject" ? <ReasonDialog require={exceptionPermissions.decide} title="Refuse this exception?" description={`${choice.item.person} is told why and cannot sign the step.`} label="Reason" maxLength={500} confirmLabel="Refuse exception" busyLabel="Sending…" onClose={() => setChoice(null)} onConfirm={send} /> : null}
  </section>;
}
