import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { useGeneratedCode } from "@/shared/codes/use-generated-code";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { usePostApiV1ProductionOrdersByAllocateProductionOrderIdWaybillMutation } from "../api/dispatch-api";
import { useGetApiV1FinishedGoodsAllocationsByIdDocumentsQuery } from "../api/goods-api";
import { audit, dispatchPermissions } from "../lib/dispatch";
import { waybillSchema, type Allocation, type WaybillValues } from "../schemas/dispatch-schema";
import { WaybillPrerequisites } from "./waybill-prerequisites";

const waybillFields: WizardField<WaybillValues>[] = [
  { type: InputTypes.TEXT, name: "code", label: "Waybill number", required: true },
  { type: InputTypes.TEXT, name: "vehicleRegistration", label: "Vehicle registration", required: true },
  { type: InputTypes.TEXT, name: "driverName", label: "Driver", required: true },
  { type: InputTypes.TEXT, name: "driverPhone", label: "Driver contact", required: true },
  { type: InputTypes.TEXT, name: "transporter", label: "Transporter (if not the company's own vehicle)" },
  { type: InputTypes.TEXTAREA, name: "deliveryAddress", label: "Actual delivery address", required: true },
  { type: InputTypes.TEXTAREA, name: "storageConditions", label: "Storage and transport conditions of the goods" },
  { type: InputTypes.TEXT, name: "sealNumber", label: "Seal number (where used)" },
  { type: InputTypes.RICHTEXT, name: "comment", label: "Comments" },
];

/** The storage conditions on the products' labels, each said once, as the waybill's starting text. */
export function goodsStorageConditions(allocation: Allocation) {
  return [...new Set(allocation.products.flatMap((product) => (product.storageCondition ? [product.storageCondition] : [])))].join("; ");
}

export function WaybillDialog({ allocation, onClose }: { allocation: Allocation; onClose: () => void }) {
  const permission = usePermissionAction(dispatchPermissions.createWaybill);
  const [create] = usePostApiV1ProductionOrdersByAllocateProductionOrderIdWaybillMutation();
  const code = useGeneratedCode("Waybill");
  const documents = useGetApiV1FinishedGoodsAllocationsByIdDocumentsQuery(
    { ...audit, id: allocation.id }, { refetchOnMountOrArgChange: true },
  );
  const paperwork = documents.isSuccess && !documents.isFetching ? documents.currentData : undefined;
  const invoiceId = paperwork?.customerPoVerifiedAt && !paperwork.waybillId ? paperwork.invoiceId : undefined;
  const [message, setMessage] = useState("");
  const form = useForm<WaybillValues>({ resolver: zodResolver(waybillSchema), defaultValues: { code: "", comment: "", vehicleRegistration: allocation.loadedVehicle ?? "", driverName: allocation.loadedDriver ?? "", driverPhone: allocation.loadedDriverPhone ?? "", transporter: "", deliveryAddress: allocation.customer.address ?? "", storageConditions: goodsStorageConditions(allocation), sealNumber: "" } });
  // The next waybill number is suggested once; what the user types is never replaced.
  useEffect(() => { if (code.ready) void code.suggest().then((next) => { if (next && !form.getValues("code")) form.setValue("code", next, { shouldValidate: true }); }); }, [code.ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const busy = form.formState.isSubmitting;
  const submit = form.handleSubmit(async (values) => {
    if (!invoiceId) return;
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await create({ ...audit, allocateProductionOrderId: allocation.id, domainEntitiesProductionOrdersCreateProductionOrderWaybill: { ...values, invoiceId, comment: values.comment.trim() || null,
      transporter: values.transporter.trim() || null, storageConditions: values.storageConditions.trim() || null, sealNumber: values.sealNumber.trim() || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`Waybill ${values.code} created`);
    onClose();
  }, () => setMessage("Correct the highlighted fields before creating the waybill."));
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Create waybill · {allocation.orderCode ?? "order"}</DialogTitle>
        <DialogDescription>The waybill travels with the goods to {allocation.customer.name}.</DialogDescription>
      </DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-3">
          <WaybillPrerequisites documents={documents} allocationId={allocation.id} onClose={onClose} />
          {invoiceId ? <FormWizard form={form} fields={waybillFields} /> : null}
        </DialogBody>
        {message ? <p role="alert" className="shrink-0 text-sm text-destructive">{message}</p> : null}
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button><Button type="submit" disabled={busy || !invoiceId}>{busy ? <><Spinner />Saving…</> : "Create waybill"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
