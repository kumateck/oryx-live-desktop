import { useCallback, useState } from "react";
import { Check, ClipboardCheck, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import type { ActionEntry } from "@/shared/actions/action-items";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { SigningAction, signingRefusal, type SigningRefusal } from "@/shared/step-signing/step-signing-api";
import { useConfirmRawMaterialReconciliationMutation, useSendBackRawMaterialReconciliationMutation } from "../../api/activity-api";
import type { RawMaterialReconciliationState } from "../../hooks/use-raw-material-reconciliation";
import { batchTask, batchTaskPermissions, stepAudit } from "../../lib/activity-access";
import { checksPassed, isWaiting, needsRecording, receivedBy, type ReconciliationRow } from "../../lib/raw-material-reconciliation";
import type { Activity, ActivityStep } from "../../schemas/activity-schema";
import { ReconciliationTable } from "./records/raw-material-reconciliation-record";
import { RawMaterialReconciliationDialog } from "./raw-material-reconciliation-dialog";
import { SigningNotice } from "./signing-notice";

const confirmTask = batchTask(batchTaskPermissions.confirmReconciliation);
const sendBackTask = batchTask(batchTaskPermissions.sendBackReconciliation);
type Open = { kind: "record" } | { kind: "confirm"; rows: readonly ReconciliationRow[] } | { kind: "return"; row: ReconciliationRow } | null;
const canConfirm = (row: ReconciliationRow, userId: string | null) => isWaiting(row) && !receivedBy(row, userId) && row.record !== null && checksPassed(row.record);

/** Every raw material of the batch on this step: recording what was received, and the supervisor's answer. `allowed` is whether this person may act on the running step. */
export function RawMaterialReconciliation({ state, activity, step, batchLabel, allowed, userId }: {
  state: RawMaterialReconciliationState; activity: Activity; step: ActivityStep; batchLabel: string; allowed: boolean; userId: string | null;
}) {
  const { can } = useAccess();
  const confirmPermission = usePermissionAction(confirmTask);
  const [confirm] = useConfirmRawMaterialReconciliationMutation();
  const [sendBack] = useSendBackRawMaterialReconciliationMutation();
  const [open, setOpen] = useState<Open>(null);
  const [signing, setSigning] = useState<{ refusal: SigningRefusal; ids: string[] } | null>(null);
  const actions = useCallback((row: ReconciliationRow): ActionEntry[] => [
    ...(canConfirm(row, userId) ? [{ id: "confirm", label: "Confirm", icon: Check, require: confirmTask, onSelect: () => setOpen({ kind: "confirm", rows: [row] }) }] : []),
    ...(isWaiting(row) && !receivedBy(row, userId) ? [{ id: "send-back", label: "Send back", icon: Undo2, require: sendBackTask, onSelect: () => setOpen({ kind: "return", row }) }] : []),
  ], [userId]);
  if (state.kind === "error") return state.retry ? <Button type="button" size="sm" variant="outline" onClick={state.retry}>Retry reconciliation check</Button> : null;
  if (state.kind !== "ready" || state.rows.length === 0) return null;
  const { rows } = state;
  const toRecord = rows.filter(needsRecording);
  const toConfirm = rows.filter((row) => canConfirm(row, userId));
  const own = rows.some((row) => isWaiting(row) && receivedBy(row, userId));
  const failed = rows.some((row) => isWaiting(row) && !receivedBy(row, userId) && row.record && !checksPassed(row.record));

  const sign = async (ids: string[], signingReason?: string): Promise<string | null> => {
    const denied = confirmPermission.check();
    if (denied) return denied;
    const result = await confirm({ ...stepAudit, stepId: step.id, domainEntitiesProductsProductionConfirmRawMaterialReconciliationRequest: { ids, signingReason: signingReason ?? null } });
    const refusal = "error" in result ? signingRefusal(result.error) : null;
    setSigning(refusal ? { refusal, ids } : null);
    if (refusal) return signingReason ? refusal.text : null;
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success(`${ids.length} raw material${ids.length === 1 ? "" : "s"} confirmed`);
    return null;
  };
  const giveBack = async (row: ReconciliationRow, reason: string): Promise<string | null> => {
    if (!row.record) return "This material is not reconciled yet.";
    const result = await sendBack({ ...stepAudit, id: row.record.id, domainEntitiesProductsProductionSendBackRawMaterialReconciliationRequest: { reason } });
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success(`${row.name} sent back`);
    return null;
  };

  return <div className="min-w-0 space-y-3">
    {allowed ? <div className="flex flex-wrap gap-2 empty:hidden">
      {toRecord.length > 0 && can(batchTask(batchTaskPermissions.recordReconciliation)) ? <Button type="button" size="sm" onClick={() => setOpen({ kind: "record" })}><ClipboardCheck />Reconcile raw materials ({toRecord.length})</Button> : null}
      {toConfirm.length > 0 && can(confirmTask) ? <Button type="button" size="sm" onClick={() => setOpen({ kind: "confirm", rows: toConfirm })}><Check />Confirm all ({toConfirm.length})</Button> : null}
    </div> : null}
    <ReconciliationTable rows={rows} actions={allowed ? actions : undefined} />
    {allowed && own ? <p className="text-sm text-muted-foreground">Someone else must confirm the materials you received.</p> : null}
    {allowed && failed ? <p className="text-sm text-muted-foreground">A material with a check answered No must be sent back, corrected and recorded again.</p> : null}
    {signing ? <SigningNotice refusal={signing.refusal} stepId={step.id} action={SigningAction.RawMaterialReconciliation} require={confirmTask} onSign={(reason) => sign(signing.ids, reason)} /> : null}
    {open?.kind === "record" ? <RawMaterialReconciliationDialog activity={activity} step={step} rows={toRecord} batchLabel={batchLabel} onClose={() => setOpen(null)} /> : null}
    {open?.kind === "confirm" ? <ConfirmActionDialog require={confirmTask} title={open.rows.length === 1 ? `Confirm ${open.rows[0]?.name ?? "this material"}?` : `Confirm ${open.rows.length} raw materials?`}
      description={`Your name and the time are recorded as supervisor. This cannot be undone. ${batchLabel}.`} confirmLabel="Confirm" busyLabel="Confirming…" destructive={false} onClose={() => setOpen(null)}
      onConfirm={() => sign(open.rows.flatMap((row) => row.record ? [row.record.id] : []))}>
      {open.rows.length > 1 ? <ul className="max-h-60 list-disc space-y-1 overflow-y-auto pl-5 text-sm">{open.rows.map((row) => <li key={row.key} className="break-words">{row.name}: {row.record?.numberOfContainers} container(s) to {row.record?.transferredTo}</li>)}</ul> : null}
    </ConfirmActionDialog> : null}
    {open?.kind === "return" ? <ReasonDialog require={sendBackTask} title={`Send ${open.row.name} back?`} description="It stays on the step's record, and the material is reconciled again." label="What must be corrected"
      confirmLabel="Send back" busyLabel="Sending back…" onClose={() => setOpen(null)} onConfirm={(reason) => giveBack(open.row, reason)} /> : null}
  </div>;
}
