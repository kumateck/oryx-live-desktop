import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { shippingKeys } from "@/modules/fg-shipping/public";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useDeliverReturnMutation } from "../api/exceptions-api";
import { exceptionAudit, type ReturnShipment } from "../lib/exceptions";

const schema = z.object({ podReference: z.string().trim().min(1, "Enter the POD reference").max(100), receivedBy: z.string().trim().min(1, "Enter who received the goods").max(200), notes: z.string().trim().max(2000) });
type Values = z.infer<typeof schema>;
const fields: readonly WizardField<Values>[] = [
  { type: InputTypes.TEXT, name: "podReference", label: "POD reference", required: true }, { type: InputTypes.TEXT, name: "receivedBy", label: "Received by", required: true },
  { type: InputTypes.TEXTAREA, name: "notes", label: "Delivery notes", rows: 2, className: "md:col-span-2" },
];

/** Records that the customer received the goods sent back to them. */
export function DeliveryDialog({ shipment, onClose }: { shipment: ReturnShipment; onClose: () => void }) {
  const permission = usePermissionAction(shippingKeys.deliver);
  const [deliver, delivering] = useDeliverReturnMutation();
  const [message, setMessage] = useState("");
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { podReference: "", receivedBy: "", notes: "" } });
  const submit = form.handleSubmit(async (values) => {
    setMessage("");
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const result = await deliver({ ...exceptionAudit, id: shipment.id, domainEntitiesFinishedGoodsDeliverReturnedGoodsRequest: { podReference: values.podReference, receivedBy: values.receivedBy, notes: values.notes || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`Delivery recorded for ${shipment.waybillCode ?? shipment.code}`); onClose();
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !delivering.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-xl">
      <DialogHeader><DialogTitle>Record delivery · {shipment.waybillCode ?? shipment.code}</DialogTitle><DialogDescription>{shipment.customerName}</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-3"><FormWizard form={form} fields={fields} className="md:grid-cols-2" />{message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}</DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={delivering.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={delivering.isLoading || !permission.allowed}>{delivering.isLoading ? <><Spinner />Recording…</> : "Record delivery"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
