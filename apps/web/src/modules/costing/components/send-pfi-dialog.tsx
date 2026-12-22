import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { DetailItem } from "@/shared/detail/detail-list";
import { useSendPfiMutation } from "../api/commercial-transaction-api";
import { sharedNumber, commercialAudit, commercialKeys, sendSchema, type SendValues, type TransactionSummary } from "../lib/commercial-transactions";

const byEmail = { value: "email", label: "Email both as PDFs" };
const methods = [byEmail, { value: "other", label: "Sent another way" }];

/** Sends the approved PFI and packing lists to the customer, by email or another way that is recorded. The invoice is never sent. */
export function SendPfiDialog({ transaction, onClose }: { transaction: TransactionSummary; onClose: () => void }) {
  const permission = usePermissionAction(commercialKeys.sendPfi);
  // The address comes from Customer Management. It is typed only when the customer's record has none.
  const saved = transaction.customerEmail;
  const [send] = useSendPfiMutation();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const form = useForm<SendValues>({ resolver: zodResolver(sendSchema), defaultValues: { method: byEmail, email: saved ?? "", message: "" } });
  const email = useWatch({ control: form.control, name: "method" }).value === "email";
  const fields = useMemo((): readonly WizardField<SendValues>[] => [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "method", label: "How it is sent", required: true, options: methods },
    ...(email && !saved ? [{ type: InputTypes.EMAIL, name: "email", label: "Customer's email", required: true, description: "This customer has no email in Customer Management." } as const] : []),
    { type: InputTypes.TEXTAREA, name: "message", label: email ? "Message to the customer (optional)" : "How they were sent", required: !email },
  ], [email, saved]);
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setBusy(true); setMessage("");
    const result = await send({ ...commercialAudit, id: transaction.id, domainEntitiesCommercialTransactionsSendCommercialTransactionPfiRequest: {
      version: transaction.version, byEmail: values.method.value === "email", email: values.method.value === "email" ? values.email.trim() : null, message: values.message.trim() || null } });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(values.method.value === "email" ? `PFI ${sharedNumber(transaction.pfiCode)} and packing list emailed to ${values.email.trim()}` : `PFI ${sharedNumber(transaction.pfiCode)} recorded as sent`);
    onClose();
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader><DialogTitle>Send PFI {sharedNumber(transaction.pfiCode)} to {transaction.customerName ?? "the customer"}</DialogTitle>
        <DialogDescription>The customer gets the PFI and the packing list. The invoice is not sent. Their purchase order can then be recorded against the PFI.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-3">{email && saved ? <dl><DetailItem label="Goes to" value={saved} /></dl> : null}<FormWizard form={form} fields={fields} />
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}</DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy || !permission.allowed}>{busy ? <><Spinner />Sending…</> : email ? "Send email" : "Mark as sent"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
