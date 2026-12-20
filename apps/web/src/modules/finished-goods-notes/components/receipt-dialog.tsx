import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatCount } from "@/shared/packing/packs";
import { audit, notePermissions, useAdjustReceiptMutation, useApproveTransferNoteMutation, type TransferNote } from "../notes";
import { packsOf, receiptBody, receiptDefaults, receiptSchema, type ReceiptMode, type ReceiptValues } from "../lib/receipt";

const fields: WizardField<ReceiptValues>[] = [
  { type: InputTypes.NUMBER, name: "physical", label: "Physical Count (packs)", min: 0, step: 1, className: "md:col-span-3" },
  { type: InputTypes.NUMBER, name: "quarantined", label: "Quarantine (packs)", min: 0, step: 1 },
  { type: InputTypes.NUMBER, name: "damaged", label: "Damaged (packs)", min: 0, step: 1 },
  { type: InputTypes.NUMBER, name: "rejected", label: "Rejected (packs)", min: 0, step: 1 },
  { type: InputTypes.TEXTAREA, name: "notes", label: "Receipt / Discrepancy Notes", className: "md:col-span-3" },
];
const packText = (value: number | null) => value === null ? "–" : `${formatCount(value)} ${value === 1 ? "pack" : "packs"}`;

/**
 * Confirm Receipt on a pending transfer, and Adjust on a received one, in the same dialog. Confirming is final:
 * no approval document follows. The saleable packs are the count less what is quarantined, damaged or rejected.
 */
export function ReceiptDialog({ note, mode, onClose }: { note: TransferNote; mode: ReceiptMode; onClose: () => void }) {
  const [approve, approving] = useApproveTransferNoteMutation();
  const [adjust, adjusting] = useAdjustReceiptMutation();
  const permission = usePermissionAction(mode === "approve" ? notePermissions.approve : notePermissions.adjust);
  const me = useCurrentUser()?.name ?? null;
  const [message, setMessage] = useState("");
  const schema = useMemo(() => receiptSchema(note, mode), [note, mode]);
  const form = useForm<ReceiptValues>({ resolver: zodResolver(schema), defaultValues: receiptDefaults(note, mode) });
  const whole = (value: number) => Number.isFinite(value) ? value : 0;
  const busy = approving.isLoading || adjusting.isLoading;
  const submit = form.handleSubmit(async (values) => {
    setMessage("");
    const body = receiptBody(note, { physical: whole(values.physical), quarantined: whole(values.quarantined), damaged: whole(values.damaged), rejected: whole(values.rejected), notes: values.notes });
    if (!body) return;
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const result = mode === "approve" ? await approve({ id: note.id, ...body })
      : await adjust({ ...audit, id: note.id, domainEntitiesProductionSchedulesAdjustTransferNoteReceiptRequest: { ...body, notes: body.notes ?? "", seenQuantityReceived: note.received, seenQuarantined: note.quarantined } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(mode === "approve" ? `Receipt of ${note.productName} confirmed` : `Receipt of ${note.productName} adjusted`, { description: `${packText(packsOf(body.quantityReceived, note.layout))} saleable in the finished goods store.` });
    onClose();
  });
  const title = mode === "approve" ? "Confirm Receipt" : "Adjust Receipt";
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>{title} · {note.number ?? note.productName}</DialogTitle>
        <DialogDescription>{note.productName}, batch {note.batchNumber ?? "–"}.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-3">
          <DetailGroup title="Transfer">
            <DetailItem label="Total Transferred" value={packText(packsOf(note.total, note.layout))} />
            <DetailItem label="From Department" value={note.department ?? note.from} />
            <DetailItem label="Receiving By" value={mode === "approve" ? me : note.receivedBy ?? me} />
          </DetailGroup>
          <FormWizard form={form} fields={fields} className="md:grid-cols-3" />
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? <><Spinner />Saving…</> : "Confirm Receipt"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
