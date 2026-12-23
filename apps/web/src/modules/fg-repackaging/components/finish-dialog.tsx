import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { batchTask } from "@/modules/activities/public";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatCount, formatShippers, shipperSplit } from "@/shared/packing/packs";
import { useFinishRepackagingMutation } from "../api/repackaging-api";
import { repackagingAudit, repackagingKeys, type Repackaging } from "../lib/repackaging";

const finishSchema = (total: number) => z.object({ packs: z.number({ message: "Enter the packs" }).int("Enter whole packs").min(0).max(total, `Enter at most ${formatCount(total)} packs`).nullable().refine((value): boolean => value !== null, "Enter the packs"), notes: z.string().trim().max(500) })
  .refine((value) => value.packs === null || value.packs >= total || value.notes.length > 0, { path: ["notes"], message: "Say why some packs could not be recovered" });
type Values = z.infer<ReturnType<typeof finishSchema>>;

/** Finishes a customer's goods: the packs that can go back to them. They are never sent on a transfer note, because they are not our stock. */
export function FinishDialog({ record, onClose }: { record: Repackaging; onClose: () => void }) {
  const total = Math.round(record.remainingQuantity / record.unitsPerPack);
  const permission = usePermissionAction(batchTask(repackagingKeys.finish));
  const [finish, finishing] = useFinishRepackagingMutation();
  const [message, setMessage] = useState("");
  const form = useForm<Values>({ resolver: zodResolver(finishSchema(total)), defaultValues: { packs: total, notes: "" } });
  const packs = form.watch("packs");
  const short = packs !== null && packs < total;
  const fields: WizardField<Values>[] = [
    { type: InputTypes.NUMBER, name: "packs", label: "Packs ready to go back", required: true, min: 0, step: 1, description: `${formatShippers(shipperSplit(packs ?? 0, record.layout.perShipper))} of ${formatCount(total)} packs` },
    { type: InputTypes.TEXTAREA, name: "notes", label: short ? "Why the rest could not be recovered" : "Notes", rows: 2, required: short },
  ];
  const submit = form.handleSubmit(async (values) => {
    setMessage("");
    if (values.packs === null) return;
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const result = await finish({ ...repackagingAudit, id: record.id, domainEntitiesFinishedGoodsCompleteRepackagingRequest: { repackedPacks: values.packs, notes: values.notes || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`${record.code} finished. The warehouse can load it for ${record.customerName ?? "the customer"}.`); onClose();
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !finishing.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader><DialogTitle>Finish {record.rework ? "rework" : "repackaging"} · {record.code}</DialogTitle>
        <DialogDescription>{record.productName}, batch {record.batchNumber ?? "–"}, for {record.customerName ?? "the customer"}. Packs you could not recover go back to restricted stock.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-3"><FormWizard form={form} fields={fields} />{message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}</DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={finishing.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={finishing.isLoading || !permission.allowed}>{finishing.isLoading ? <><Spinner />Finishing…</> : "Finish"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
