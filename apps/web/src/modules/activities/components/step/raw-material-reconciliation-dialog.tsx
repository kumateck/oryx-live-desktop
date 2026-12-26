import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { SigningAction, signingRefusal, type SigningRefusal } from "@/shared/step-signing/step-signing-api";
import { useRecordRawMaterialReconciliationMutation } from "../../api/activity-api";
import { batchTask, batchTaskPermissions, stepAudit } from "../../lib/activity-access";
import { receivingStages, reconciliationRequest, type ReconciliationRow } from "../../lib/raw-material-reconciliation";
import { recordQuantity } from "../../lib/step-record-details";
import type { Activity, ActivityStep } from "../../schemas/activity-schema";
import { reconciliationFormSchema, type ReconciliationFormInput, type ReconciliationFormValues } from "../../schemas/raw-material-reconciliation-schema";
import { SigningNotice } from "./signing-notice";

const yesNo = [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }] as const;
const weightAnswers = [...yesNo, { value: "none", label: "Not in this BMR" }] as const;
const require = batchTask(batchTaskPermissions.recordReconciliation);
type Form = UseFormReturn<ReconciliationFormInput, object, ReconciliationFormValues>;

function MaterialFields({ form, index, row }: { form: Form; index: number; row: ReconciliationRow }) {
  const fields = useMemo((): WizardField<ReconciliationFormInput>[] => [
    { type: InputTypes.NUMBER, name: `materials.${index}.containers`, label: "Containers", min: 1, step: 1 },
    { type: InputTypes.SELECT, name: `materials.${index}.weight`, label: "Weight check OK?", mode: "single", source: "sync", options: weightAnswers, placeholder: "Select" },
    { type: InputTypes.SELECT, name: `materials.${index}.label`, label: "Label check OK?", mode: "single", source: "sync", options: yesNo, placeholder: "Select" },
    { type: InputTypes.SELECT, name: `materials.${index}.documentation`, label: "Documentation OK?", mode: "single", source: "sync", options: yesNo, placeholder: "Select" },
    { type: InputTypes.TEXT, name: `materials.${index}.remarks`, label: "Remarks", className: "md:col-span-4", placeholder: "Required when a check is answered No" },
  ], [index]);
  return <li aria-label={row.name} className="space-y-2 rounded-md border p-3">
    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
      <p className="min-w-0 break-words text-sm font-medium">{row.name}{row.code ? <span className="font-normal text-muted-foreground"> · {row.code}</span> : null}</p>
      <p className="text-sm tabular-nums text-muted-foreground">Issued {recordQuantity(row.quantity, row.unit)}</p>
    </div>
    {row.record?.sentBackReason ? <p className="break-words text-sm text-destructive">Sent back because: {row.record.sentBackReason}</p> : null}
    <FormWizard form={form} fields={fields} className="md:grid-cols-4" />
  </li>;
}

/** The receiver's half of the BMR's "Reconciliation of Material", for every raw material still open. Saving it is the receiver's signature. */
export function RawMaterialReconciliationDialog({ activity, step, rows: openRows, batchLabel, onClose }: {
  activity: Activity; step: ActivityStep; rows: readonly ReconciliationRow[]; batchLabel: string; onClose: () => void;
}) {
  // The list refreshes in the background; the form keeps the materials it opened with.
  const [rows] = useState(openRows);
  const [record, mutation] = useRecordRawMaterialReconciliationMutation();
  const permission = usePermissionAction(require);
  const [message, setMessage] = useState("");
  const [signing, setSigning] = useState<SigningRefusal | null>(null);
  const form = useForm<ReconciliationFormInput, object, ReconciliationFormValues>({ resolver: zodResolver(reconciliationFormSchema),
    defaultValues: { materials: rows.map((row) => ({ materialId: row.key, containers: null, weight: null, label: null, documentation: null, remarks: "" })) } });
  const fields = useMemo((): WizardField<ReconciliationFormInput>[] => [
    { type: InputTypes.SELECT, name: "transferTo", label: "Material transfer to", mode: "single", source: "sync", required: true, options: receivingStages(activity.steps, step), placeholder: "Select the stage" },
  ], [activity.steps, step]);
  const listError = form.formState.errors.materials;
  const listMessage = listError?.root?.message ?? listError?.message;

  const send = (signingReason?: string) => form.handleSubmit(async (values) => {
    setMessage("");
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const request = reconciliationRequest(values, signingReason);
    const result = await record({ ...stepAudit, stepId: step.id, domainEntitiesProductsProductionRecordRawMaterialReconciliationRequest: request });
    const refusal = "error" in result ? signingRefusal(result.error) : null;
    setSigning(refusal);
    if (refusal) return;
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`${request.materials.length} raw material${request.materials.length === 1 ? "" : "s"} reconciled. A supervisor must confirm.`);
    onClose();
  });

  return <Dialog open onOpenChange={(open) => { if (!open && !mutation.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-4xl">
      <DialogHeader><DialogTitle>Raw material reconciliation</DialogTitle>
        <DialogDescription>{batchLabel}. Check each raw material you received. Leave one blank to reconcile it later. Your name and the time are recorded, and someone else confirms as supervisor.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void send()(event); }} className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-4">
          <FormWizard form={form} fields={fields} className="md:grid-cols-2" />
          <ul className="space-y-3">{rows.map((row, index) => <MaterialFields key={row.key} form={form} index={index} row={row} />)}</ul>
          {listMessage ? <p role="alert" className="text-sm text-destructive">{listMessage}</p> : null}
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
          {signing ? <SigningNotice refusal={signing} stepId={step.id} action={SigningAction.RawMaterialReconciliation} require={require} onSign={async (reason) => { await send(reason)(); return null; }} /> : null}
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={mutation.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={mutation.isLoading || !permission.allowed}>{mutation.isLoading ? <><Spinner />Recording…</> : "Record reconciliation"}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
