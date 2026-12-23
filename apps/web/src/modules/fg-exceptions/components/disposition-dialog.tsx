import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatCount, formatShippers, shipperSplit } from "@/shared/packing/packs";
import { useDestroyMutation, useRepackageMutation, useReworkMutation } from "../api/exceptions-api";
import { batchRecall, exceptionAudit, exceptionKeys, type FgException } from "../lib/exceptions";

export type Disposition = "repackage" | "rework" | "destroy";
const words = {
  repackage: { title: "Send for repackaging", confirm: "Send for repackaging", done: "sent for repackaging", key: exceptionKeys.repackage },
  rework: { title: "Authorise rework", confirm: "Authorise rework", done: "sent for rework", key: exceptionKeys.rework },
  destroy: { title: "Record destruction", confirm: "Record destruction", done: "recorded as destroyed", key: exceptionKeys.destroy },
} as const;
const valuesSchema = (kind: Disposition, most: number) => z.object({
  packs: z.number({ message: "Enter the packs" }).int("Enter whole packs").positive("Enter the packs").max(most, `Enter at most ${formatCount(most)} packs`).nullable().refine((value): boolean => value !== null, "Enter the packs"),
  words: kind === "destroy" ? z.string().trim().min(1, "Enter the destruction reference and who authorised it").max(200, "Keep it within 200 characters") : z.string().trim().max(500, "Keep the notes within 500 characters"),
});
type Values = z.infer<ReturnType<typeof valuesSchema>>;

/** Decides what happens to restricted packs: the department that made them repackages or reworks them, or they are destroyed. */
export function DispositionDialog({ kind, record, onClose }: { kind: Disposition; record: FgException; onClose: () => void }) {
  const copy = words[kind];
  const permission = usePermissionAction(copy.key);
  const [repackage, repackaging] = useRepackageMutation();
  const [rework, reworking] = useReworkMutation();
  const [destroy, destroying] = useDestroyMutation();
  const busy = repackaging.isLoading || reworking.isLoading || destroying.isLoading;
  const [message, setMessage] = useState("");
  const form = useForm<Values>({ resolver: zodResolver(valuesSchema(kind, record.restrictedPacks)), defaultValues: { packs: record.restrictedPacks, words: "" } });
  const packs = form.watch("packs");
  const whole = kind === "destroy" && record.type === batchRecall;
  const fields: WizardField<Values>[] = [
    { type: InputTypes.NUMBER, name: "packs", label: "Quantity (Packs)", required: true, min: 1, step: 1, readOnly: whole,
      description: whole ? "Recalled packs are destroyed together." : packs && packs > 0 ? `${formatShippers(shipperSplit(packs, record.packsPerShipper))} of ${formatCount(record.restrictedPacks)} packs` : `At most ${formatCount(record.restrictedPacks)} packs` },
    kind === "destroy" ? { type: InputTypes.TEXT, name: "words", label: "Destruction reference and who authorised it", required: true }
      : { type: InputTypes.TEXTAREA, name: "words", label: "Instructions for the department", rows: 3 },
  ];
  const submit = form.handleSubmit(async (values) => {
    setMessage("");
    if (values.packs === null) return;
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const target = { ...exceptionAudit, id: record.id };
    const send = { ...target, domainEntitiesFinishedGoodsSendExceptionToDepartmentRequest: { packs: values.packs, notes: values.words || null } };
    const result = kind === "destroy" ? await destroy({ ...target, domainEntitiesFinishedGoodsDestroyExceptionRequest: { packs: values.packs, evidence: values.words } })
      : kind === "rework" ? await rework(send) : await repackage(send);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`${formatCount(values.packs)} packs of ${record.code} ${copy.done}`);
    onClose();
  });
  const next = kind === "destroy" ? "This cannot be undone." : record.customerId ? `${record.departmentName ?? "The department"} works on them from its Repackaging page. They then go straight back to ${record.customerName ?? "the customer"}.`
    : `${record.departmentName ?? "The department"} works on them from its Repackaging page and returns them on a transfer note.`;
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader><DialogTitle>{copy.title} · {record.code}</DialogTitle><DialogDescription>{record.productName}, batch {record.batchNumber ?? "–"}. {next}</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-3"><FormWizard form={form} fields={fields} />
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}</DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" variant={kind === "destroy" ? "destructive" : "default"} disabled={busy || !permission.allowed}>{busy ? <><Spinner />Saving…</> : copy.confirm}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
