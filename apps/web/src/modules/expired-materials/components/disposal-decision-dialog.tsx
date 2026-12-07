import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { InputTypes } from "@/shared/forms/input-types";
import type { WizardField } from "@/shared/forms/form-wizard";
import type { MaterialKind } from "@/shared/reference-data/kind-tabs";
import { disposalApi } from "../api/disposal-api";
import { disposalAudit, disposalPermissions } from "../lib/disposals";

export type DisposalDecision = "approve" | "reject" | "complete";
const schema = z.object({ reason: z.string().trim().min(3, "Enter at least 3 characters.").max(1000) });
type Values = z.infer<typeof schema>;

export function DisposalDecisionDialog({ id, batch, kind, decision, requestReason, onClose }: {
  id: string; batch: string; kind: MaterialKind; decision: DisposalDecision; requestReason: string | null | undefined; onClose: () => void;
}) {
  const permission = usePermissionAction(disposalPermissions[kind][decision]);
  const [approveRaw, rawApproval] = disposalApi.useApproveRawMaterialDisposalMutation();
  const [approvePackaging, packagingApproval] = disposalApi.useApprovePackagingMaterialDisposalMutation();
  const [rejectRaw, rawRejection] = disposalApi.useRejectRawMaterialDisposalMutation();
  const [rejectPackaging, packagingRejection] = disposalApi.useRejectPackagingMaterialDisposalMutation();
  const [completeRaw, rawCompletion] = disposalApi.useCompleteRawMaterialDisposalMutation();
  const [completePackaging, packagingCompletion] = disposalApi.useCompletePackagingMaterialDisposalMutation();
  const [message, setMessage] = useState("");
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { reason: "" } });
  const submitting = [rawApproval, packagingApproval, rawRejection, packagingRejection,
    rawCompletion, packagingCompletion].some(result => result.isLoading);
  const operations = kind === 0
    ? { approve: approveRaw, reject: rejectRaw, complete: completeRaw }
    : { approve: approvePackaging, reject: rejectPackaging, complete: completePackaging };
  const completing = decision === "complete";
  const label = completing ? "Record permanent disposal" : decision === "approve" ? "Approve disposal" : "Reject disposal";
  const fields: WizardField<Values>[] = [];
  if (!completing && requestReason) {
    fields.push({ type: InputTypes.LABEL, id: "disposal-request-note", label: "Disposal request note",
      text: requestReason, className: "whitespace-pre-wrap break-words rounded-md border bg-muted/30 p-3 md:col-span-2" });
  }
  fields.push({ type: InputTypes.TEXTAREA, name: "reason",
    label: completing ? "Disposal evidence or certificate reference" : "Review reason", required: true });
  const submit = async (values: Values) => {
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const result = await operations[decision]({ ...disposalAudit, id, domainEntitiesMaterialsBatchMaterialDisposalEvidence: values });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(completing ? "Permanent disposal recorded" : decision === "approve" ? "Disposal approved" : "Disposal rejected");
    onClose();
  };
  return <SettingsFormDialog title={`${label} · ${batch}`}
    description={completing ? "Record this only after the material is physically disposed of. The full approved quantity is removed from the shelf and recorded in stock history."
      : "Review this disposal request and record the reason for your decision."}
    form={form} fields={fields} saving={submitting} submitDisabled={!permission.allowed} message={message}
    submitLabel={label} onSubmit={submit} onClose={onClose} />;
}
