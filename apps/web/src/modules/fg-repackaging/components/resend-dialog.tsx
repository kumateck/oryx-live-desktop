import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { SigningNotice, batchTask, transferNoteNumber } from "@/modules/activities/public";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { emptyCount, fgCount, fgText, yieldOf } from "@/shared/packing/fg-quantity";
import { SigningAction, signingRefusal, type SigningRefusal } from "@/shared/step-signing/step-signing-api";
import { useResendMutation } from "../api/repackaging-api";
import { repackagingAudit, repackagingKeys, returnedText, type Repackaging } from "../lib/repackaging";

const count = (message: string) => z.number().or(z.nan()).transform((value) => Number.isNaN(value) ? 0 : value).refine((value) => Number.isInteger(value) && value >= 0, message);
const schema = z.object({ shippers: count("Enter a whole number of shippers, 0 or more"), loose: count("Enter a whole number of loose packs, 0 or more") });
type Values = z.input<typeof schema>;
const fields = [{ type: InputTypes.NUMBER, name: "shippers", label: "Shippers to send", min: 0, step: 1 }, { type: InputTypes.NUMBER, name: "loose", label: "Loose packs to send", min: 0, step: 1 }] as const satisfies readonly WizardField<Values>[];
const resend = batchTask(repackagingKeys.resend);

/** Sends repackaged shippers to the finished goods store on a new transfer note. Only what is left on the record can be sent. */
export function ResendDialog({ record, onClose }: { record: Repackaging; onClose: () => void }) {
  const left = fgCount(record.remainingQuantity, record.layout) ?? emptyCount();
  const form = useForm<Values, unknown, z.output<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { shippers: left.shippers, loose: left.loose } });
  const [save, saving] = useResendMutation();
  const permission = usePermissionAction(resend);
  const [message, setMessage] = useState("");
  const [signing, setSigning] = useState<SigningRefusal | null>(null);
  const send = (signingReason?: string) => form.handleSubmit(async (values) => {
    setMessage("");
    const quantity = yieldOf(values.shippers, values.loose, record.layout);
    if (!quantity) { form.setError("shippers", { message: "Enter what to send" }); return; }
    if (quantity > record.remainingQuantity) { form.setError("shippers", { message: `Send only the repackaged items: ${fgText(record.remainingQuantity, record.layout)} is left` }); return; }
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const body = { transferNoteNumber: transferNoteNumber(), batchManufacturingRecordId: record.batchManufacturingRecordId, productPackingId: record.productPackingId, uoMId: record.uoMId,
      productionActivityStepId: record.productionActivityStepId, quantityPerPack: record.unitsPerPack, totalQuantity: quantity, isPartial: false, repackagingId: record.id, ...(signingReason ? { signingReason } : {}) };
    const result = await save({ ...repackagingAudit, domainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteRequest: body });
    const refusal = "error" in result ? signingRefusal(result.error) : null;
    setSigning(refusal);
    if (refusal) return;
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`${fgText(quantity, record.layout)} of ${record.productName} sent to the finished goods store again`);
    onClose();
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !saving.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-xl">
      <DialogHeader><DialogTitle>Resend FGTN · {record.code}</DialogTitle>
        <DialogDescription>{record.productName}, batch {record.batchNumber ?? "–"}. Came back: {returnedText(record)}.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void send()(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-3">
          <FormWizard form={form} fields={fields} className="md:grid-cols-2" />
          <p className="text-sm text-muted-foreground">Left to send: {fgText(record.remainingQuantity, record.layout)}. Lower it to send part now and the rest later.</p>
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
          {signing && record.productionActivityStepId ? <SigningNotice refusal={signing} stepId={record.productionActivityStepId} action={SigningAction.TransferNote} require={resend} onSign={async (reason) => { await send(reason)(); return null; }} />
            : signing ? <p role="alert" className="text-sm text-destructive">{signing.text}</p> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={saving.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving.isLoading}>{saving.isLoading ? <><Spinner />Sending…</> : "Send to store"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
