import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { swapApi, swapPermissions, swapReturnText, swapShiftText, swapsSchema, swapStatuses, SwapStatus, type ShiftSwap } from "@/shared/shifts/swap-api";

const column = dataTableColumns<ShiftSwap>();
const none: ShiftSwap[] = [];

/** Swaps for the departments the signed-in person plans. The server refuses a decision from either person in the swap. */
export function ShiftSwapsPage() {
  const [all, setAll] = useState(false);
  const table = useServerTable({ resetKey: all ? "all" : "waiting" });
  const query = swapApi.useShiftSwapRequestsQuery({ page: table.page, pageSize: table.pageSize, ...(all ? {} : { status: SwapStatus.AwaitingApproval }) });
  const [decide] = swapApi.useDecideShiftSwapMutation();
  const gate = usePermissionAction(swapPermissions.decide);
  const [choice, setChoice] = useState<{ swap: ShiftSwap; decision: "approve" | "reject" } | null>(null);
  const parsed = useMemo(() => query.currentData ? swapsSchema.safeParse(query.currentData.data) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : none;
  const columns = useMemo(() => column.columns([
    column.accessor("requesterName", { header: "Asked by", size: 160, cell: ({ row }) => <span className="font-medium break-words">{row.original.requesterName}</span> }),
    column.accessor((row) => swapShiftText(row), { id: "shift", header: "Gives up" }),
    column.accessor("colleagueName", { header: "Taken by", size: 160 }),
    column.accessor((row) => swapReturnText(row) ?? "Nothing in return", { id: "back", header: "Gives in return" }),
    column.accessor((row) => row.reason ?? "", { id: "reason", header: "Reason" }),
    column.accessor((row) => row.departmentName ?? "", { id: "department", header: "Department", size: 150 }),
    column.accessor((row) => swapStatuses[row.status] ?? "Unknown", { id: "status", header: "Status", size: 190, cell: ({ row }) => <span className="space-y-1"><Badge variant={row.original.status === SwapStatus.AwaitingApproval ? "secondary" : "outline"}>{swapStatuses[row.original.status]}</Badge>
      {row.original.decidedBy ? <span className="block text-muted-foreground">{row.original.decidedBy}{row.original.decisionComment ? `: ${row.original.decisionComment}` : ""}</span> : null}</span> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.requesterName}`} items={row.original.status === SwapStatus.AwaitingApproval ? [
      { id: "approve", label: "Approve", icon: Check, require: swapPermissions.decide, onSelect: () => setChoice({ swap: row.original, decision: "approve" }) },
      { id: "reject", label: "Do not approve", icon: X, require: swapPermissions.decide, destructive: true, onSelect: () => setChoice({ swap: row.original, decision: "reject" }) }] : []} /> }),
  ]), []);
  const send = async (reason: string | null): Promise<string | null> => {
    if (!choice) return null;
    const denied = gate.check();
    if (denied) return denied;
    const result = await decide({ id: choice.swap.id, decision: choice.decision, reason });
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success(choice.decision === "approve" ? "Swap approved and the roster changed" : "Swap not approved");
    return null;
  };
  const back = choice ? swapReturnText(choice.swap) : null;
  return <section className="page-fill">
    <PageHeader title="Shift swaps" crumbs={[{ label: "Human resources" }, { label: "Shift swaps" }]} actions={<div role="group" aria-label="Swaps shown" className="flex gap-1">
      <Button size="sm" variant={all ? "ghost" : "secondary"} aria-pressed={!all} onClick={() => setAll(false)}>Waiting for approval</Button>
      <Button size="sm" variant={all ? "secondary" : "ghost"} aria-pressed={all} onClick={() => setAll(true)}>All swaps</Button></div>} />
    <ServerDataTable label="Shift swaps" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.currentData, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned swaps the app could not read." : null} onRetry={() => { void query.refetch(); }}
      emptyTitle={all ? "No shift swaps" : "No swaps waiting for approval"} emptyDescription="A swap comes here after the colleague agrees to it." />
    {choice?.decision === "approve" ? <ConfirmActionDialog require={swapPermissions.decide} destructive={false} title="Approve this swap?" confirmLabel="Approve swap" busyLabel="Approving…" onClose={() => setChoice(null)} onConfirm={() => send(null)}
      description={`${choice.swap.colleagueName} takes ${swapShiftText(choice.swap)} from ${choice.swap.requesterName}.${back ? ` ${choice.swap.requesterName} takes ${back} in return.` : ""} The limits on hours and rest are checked again.`} /> : null}
    {choice?.decision === "reject" ? <ReasonDialog require={swapPermissions.decide} title="Do not approve this swap?" description="Both people keep their own shifts and are told why." label="Reason" confirmLabel="Do not approve" busyLabel="Sending…" onClose={() => setChoice(null)} onConfirm={send} /> : null}
  </section>;
}
