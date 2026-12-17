import { useMemo, useState } from "react";
import { History } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ApprovalAssignee } from "@/shared/approvals/approval-assignee";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { rosterApi, rosterPermissions, rosterStateSchema, type RosterStep } from "@/shared/shifts/roster-api";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { RosterStatus, rosterStatuses, type Schedule } from "../schemas/contracts";
import { day } from "../lib/calendar";
import { RosterHistoryDialog } from "./roster-history-dialog";

const explained: Record<RosterStatus, string> = {
  [RosterStatus.Draft]: "Staff cannot see these shifts yet.",
  [RosterStatus.Submitted]: "The roster is locked until it is approved or returned.",
  [RosterStatus.Published]: "Staff see these shifts in My shifts. Each change needs a reason.",
};
const done: Record<RosterStep, string> = { submit: "Roster sent", withdraw: "Roster back in draft", approve: "Approval recorded", return: "Roster returned to the planner" };
const shown = 5;

/** Where the roster stands, what stops it from being published, and the next step. */
export function RosterPanel({ schedule }: { schedule: Schedule }) {
  const query = rosterApi.useShiftRosterQuery(schedule.id);
  const [move] = rosterApi.useMoveShiftRosterMutation();
  const submitting = usePermissionAction(rosterPermissions.submit), approving = usePermissionAction(rosterPermissions.approve);
  const [step, setStep] = useState<RosterStep | "history" | null>(null);
  const parsed = useMemo(() => query.currentData ? rosterStateSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <Skeleton className="h-16" />;
  if (query.error || !parsed?.success) return <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
    <p>{query.error ? apiErrorMessage(query.error) : "The roster's approval state could not be read."}</p>
    <Button size="sm" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div>;

  const state = parsed.data, close = () => setStep(null);
  const open = schedule.scheduleStatus !== 3 && schedule.scheduleStatus !== 4 && schedule.endDate.slice(0, 10) >= day(new Date());
  const late = open && state.status !== RosterStatus.Published && state.publishBy.slice(0, 10) < day(new Date());
  const send = async (next: RosterStep, reason?: string): Promise<string | null> => {
    const denied = (next === "submit" || next === "withdraw" ? submitting : approving).check();
    if (denied) return denied;
    const result = await move({ id: schedule.id, step: next, ...(reason ? { reason } : {}) });
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success(next === "submit" && !state.approvalRequired ? "Roster published" : done[next]);
    return null;
  };
  const submitLabel = state.approvalRequired ? "Submit for approval" : "Publish roster";
  return <section aria-label="Roster" className="space-y-2 rounded-lg border p-3 text-sm">
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Badge variant={state.status === RosterStatus.Published ? "default" : "secondary"}>{rosterStatuses[state.status]}{state.version ? ` · version ${state.version}` : ""}</Badge>
      {state.status === RosterStatus.Submitted ? <ApprovalAssignee modelType="ShiftSchedule" modelId={schedule.id} /> : null}
      <p className="text-muted-foreground">{explained[state.status]}</p>
      <div className="ml-auto flex flex-wrap gap-2">
        <Button size="sm" variant="ghost" onClick={() => setStep("history")}><History />History</Button>
        {open && state.status === RosterStatus.Draft ? <PermissionGuard require={rosterPermissions.submit}><Button size="sm" onClick={() => setStep("submit")}>{submitLabel}</Button></PermissionGuard> : null}
        {open && state.status === RosterStatus.Submitted ? <>
          <PermissionGuard require={rosterPermissions.submit}><Button size="sm" variant="outline" onClick={() => setStep("withdraw")}>Withdraw</Button></PermissionGuard>
          <PermissionGuard require={rosterPermissions.approve}><Button size="sm" variant="outline" onClick={() => setStep("return")}>Return</Button>
            <Button size="sm" disabled={state.approvalBlock !== null} onClick={() => setStep("approve")}>Approve and publish</Button></PermissionGuard></> : null}
      </div>
    </div>
    {open && state.status === RosterStatus.Submitted && state.approvalBlock ? <PermissionGuard require={rosterPermissions.approve}><p>{state.approvalBlock}</p></PermissionGuard> : null}
    {late ? <p>Staff should have had this roster by {formatDate(state.publishBy) ?? state.publishBy.slice(0, 10)}. You can still publish it.</p> : null}
    {state.conflicts.length ? <div className="space-y-1"><p className="font-medium">{state.status === RosterStatus.Published ? "These shifts no longer fit the rules:" : "Correct these before publishing:"}</p>
      <ul className="space-y-1">{state.conflicts.slice(0, shown).map((item) => <li key={item.employeeId} className="break-words"><span className="font-medium">{item.name}:</span> {item.reason}</li>)}</ul>
      {state.conflicts.length > shown ? <p>and {state.conflicts.length - shown} more</p> : null}</div> : null}
    {state.gaps.length ? <div className="space-y-1"><p className="font-medium">{state.stopShortRosters && state.status !== RosterStatus.Published ? "Short of people. Fill these before publishing:" : "Short of people on some days:"}</p>
      <ul className="space-y-1">{state.gaps.slice(0, shown).map((gap) => <li key={`${gap.lineName}-${gap.shiftName}-${gap.reason}`} className="break-words"><span className="font-medium">{gap.lineName}, {gap.shiftName}:</span> {gap.reason} ({gap.days.map((date) => formatDate(date) ?? date.slice(0, 10)).join(", ")})</li>)}</ul>
      {state.gaps.length > shown ? <p>and {state.gaps.length - shown} more</p> : null}</div> : null}
    {state.holidaysRostered.length ? <p>People are rostered on a public holiday: {state.holidaysRostered.map((date) => formatDate(date) ?? date.slice(0, 10)).join(", ")}.</p> : null}
    {step === "history" ? <RosterHistoryDialog name={schedule.scheduleName} history={state.history} onClose={close} /> : null}
    {step === "submit" ? <ConfirmActionDialog require={rosterPermissions.submit} destructive={false} title={`${submitLabel}?`} confirmLabel={submitLabel} busyLabel="Sending…" onClose={close} onConfirm={() => send("submit")}
      description={state.approvalRequired ? "Someone who did not prepare the roster approves it. Nobody can change it until then." : "Staff are told about their shifts. Each change after this needs a reason."} /> : null}
    {step === "withdraw" ? <ConfirmActionDialog require={rosterPermissions.submit} destructive={false} title="Withdraw the roster?" description="It goes back to draft so you can change it. Submit it again when it is ready." confirmLabel="Withdraw" busyLabel="Withdrawing…" onClose={close} onConfirm={() => send("withdraw")} /> : null}
    {step === "approve" ? <ConfirmActionDialog require={rosterPermissions.approve} destructive={false} title="Approve and publish the roster?" description="Staff are told about their shifts. Each change after this needs a reason." confirmLabel="Approve and publish" busyLabel="Publishing…" onClose={close} onConfirm={() => send("approve")} /> : null}
    {step === "return" ? <ReasonDialog require={rosterPermissions.approve} title="Return the roster?" description="The planner is told why and can change it." label="What should change" confirmLabel="Return roster" busyLabel="Returning…" onClose={close} onConfirm={(reason) => send("return", reason)} /> : null}
  </section>;
}
