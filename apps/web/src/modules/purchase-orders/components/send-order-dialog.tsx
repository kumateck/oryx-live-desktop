import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { PurchaseOrder } from "@/modules/proforma-requests/schemas/purchase-order-schema";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formDate, utcBoundary } from "@/shared/format/date-boundary";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import type { SupplierType } from "@/shared/procurement/supplier-type";
import { usePostApiV1ProcurementPurchaseOrderByPurchaseOrderIdMutation, usePostApiV1ProcurementPurchaseOrderByPurchaseOrderIdWithoutEmailMutation } from "../api/order-api";
import { audit, sendOrderPermissions } from "../lib/purchase-order-access";
import { sendOrderSchema, type SendOrderValues } from "../schemas/order-form-schema";
import { ReviewOrderDialog } from "./review-order-dialog";

function startOfToday(): Date { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), now.getDate()); }

/** An approved order to send to its supplier. The server emails the order as a PDF and records when delivery is expected; Save only records it without the email. */
export function SendOrderDialog({ order, type, onClose }: { order: PurchaseOrder; type: SupplierType; onClose: () => void }) {
  const { has } = useAccess();
  const [send] = usePostApiV1ProcurementPurchaseOrderByPurchaseOrderIdMutation();
  const [save] = usePostApiV1ProcurementPurchaseOrderByPurchaseOrderIdWithoutEmailMutation();
  const permission = usePermissionAction(sendOrderPermissions[type]);
  const [today] = useState(startOfToday);
  const estimated = formDate(order.estimatedDelivery);
  // The date from the proforma invoice is offered, unless it has already passed.
  const form = useForm<SendOrderValues>({ resolver: zodResolver(sendOrderSchema), defaultValues: estimated && estimated >= today ? { expectedDelivery: estimated } : {} });
  const [fields] = useState((): WizardField<SendOrderValues>[] => [{ type: InputTypes.DATE, name: "expectedDelivery", label: "Expected delivery", required: true, minDate: today }]);
  const maySend = has(sendOrderPermissions[type]);
  const body = () => ({ ...audit, purchaseOrderId: order.id, domainEntitiesPurchaseOrdersRequestSendPurchaseOrderRequest: { expectedDeliveryDate: utcBoundary(form.getValues("expectedDelivery")) } });
  const saveOnly = async () => {
    if (!await form.trigger()) return null;
    const denied = permission.check();
    if (denied) return denied;
    const result = await save(body());
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Purchase order saved as sent", { description: "The supplier was not emailed." });
    onClose();
    return null;
  };
  return <ReviewOrderDialog order={order} type={type} title="Send purchase order" description="Email the order to the supplier, or save it without an email. Either way it is recorded as sent and can be invoiced against."
    action={maySend ? { label: "Send order by email", busyLabel: "Sending…" } : null} secondary={maySend ? { label: "Save only", busyLabel: "Saving…", onAct: saveOnly } : null} onClose={onClose}
    block={maySend && !order.supplier.email ? "This supplier has no email address. Add one on the supplier's record to email the order, or use Save only." : null}
    onAct={async () => {
      if (!await form.trigger()) return null;
      const denied = permission.check();
      if (denied) return denied;
      const result = await send(body());
      // The server records the order as sent before it emails it, so a failure here may still have moved the order on.
      if ("error" in result) return `${apiErrorMessage(result.error)} The order may already be recorded as sent; check it in the order list before trying again.`;
      toast.success("Purchase order sent", { description: `Emailed to ${order.supplier.email ?? order.supplier.name}.` });
      onClose();
      return null;
    }}>
    {maySend ? <FormWizard form={form} fields={fields} className="md:grid-cols-2" /> : null}
  </ReviewOrderDialog>;
}
