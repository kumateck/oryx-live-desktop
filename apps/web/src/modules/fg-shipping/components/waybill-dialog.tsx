import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePostApiV1ShippingWaybillsMutation } from "../api/shipping-api";
import { deliveryMethods, shippingAudit, shippingKeys, type LoadingRecord } from "../lib/shipping";

/** Generate Waybill: one per loading record, from its loaded packs, with the delivery method. */
export function WaybillDialog({ record, onClose }: { record: LoadingRecord; onClose: () => void }) {
  const [method, setMethod] = useState<string>("");
  const [problem, setProblem] = useState("");
  const [issue, issuing] = usePostApiV1ShippingWaybillsMutation();
  const permission = usePermissionAction(shippingKeys.waybill);
  const submit = async () => {
    const chosen = deliveryMethods.find((item) => String(item.value) === method);
    if (!chosen) { setProblem("Choose the delivery method."); return; }
    const denied = permission.check();
    if (denied) { setProblem(denied); return; }
    const result = await issue({ ...shippingAudit, domainEntitiesShippingIssueWaybillRequest: { loadingRecordId: record.id, deliveryMethod: chosen.value } });
    if ("error" in result) { setProblem(apiErrorMessage(result.error)); return; }
    toast.success(`Waybill ${result.data.code ?? ""} issued`);
    onClose();
  };
  return <Dialog open onOpenChange={(open) => { if (!open && !issuing.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-md">
      <DialogHeader><DialogTitle>Generate Waybill</DialogTitle>
        <DialogDescription>{record.code} · {record.customerName} · {record.totalLoaded.toLocaleString()} packs loaded</DialogDescription></DialogHeader>
      <form className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <DialogBody className="space-y-3">
          <Field><FieldLabel>Delivery method</FieldLabel>
            <Select value={method} onValueChange={setMethod}><SelectTrigger aria-label="Delivery method"><SelectValue placeholder="Choose a method" /></SelectTrigger>
              <SelectContent>{deliveryMethods.map((item) => <SelectItem key={item.value} value={String(item.value)}>{item.label}</SelectItem>)}</SelectContent></Select></Field>
          {problem ? <p role="alert" className="text-sm text-destructive">{problem}</p> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={issuing.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={issuing.isLoading}>{issuing.isLoading ? "Issuing…" : "Generate Waybill"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
