import { useEffect, useState } from "react";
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
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { formatCount, formatShippers, shipperSplit } from "@/shared/packing/packs";
import { useLogExceptionMutation } from "../api/exceptions-api";
import { useBatchChoices, useBatchHistory } from "../hooks/use-batches";
import { batchRecall, exceptionAudit, exceptionKeys, exceptionTypeOf, exceptionTypes, needsCustomer } from "../lib/exceptions";
import { packSources, waybillChoices } from "../lib/sources";

const option = z.custom<SelectOption>().nullable().refine((value): boolean => Boolean(value), "Choose one");
const schema = z.object({
  type: option, batch: option, source: option, waybill: z.custom<SelectOption>().nullable(),
  packs: z.number({ message: "Enter the packs" }).int("Enter whole packs").positive("Enter the packs").nullable().refine((value): boolean => value !== null, "Enter the packs"),
  reason: z.string().trim().min(1, "Enter the reason").max(500), notes: z.string().trim().max(2000),
});
type Values = z.infer<typeof schema>;
const types = exceptionTypes.map((item) => ({ value: String(item.value), label: item.label }));

/** Logs packs a customer returned, or the store set aside. They go to restricted stock until someone decides what happens to them. */
export function LogExceptionDialog({ batch = null, onClose }: { batch?: SelectOption | null; onClose: () => void }) {
  const permission = usePermissionAction(exceptionKeys.log);
  const batches = useBatchChoices();
  const [log, logging] = useLogExceptionMutation();
  const [message, setMessage] = useState("");
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { type: null, batch, source: null, waybill: null, packs: null, reason: "", notes: "" } });
  const type = exceptionTypeOf(form.watch("type")?.value);
  const batchId = form.watch("batch")?.value ?? null;
  const sourceKey = form.watch("source")?.value;
  const packs = form.watch("packs");
  const { history, loading, error } = useBatchHistory(batchId);
  const sources = history && type !== null ? packSources(history, type) : [];
  const source = sources.find((item) => item.key === sourceKey) ?? null;
  const waybills = history ? waybillChoices(history, source) : [];
  // What can be chosen below depends on the fields above, so a changed answer clears the ones that followed it.
  useEffect(() => { form.setValue("source", null); }, [form, type, batchId]);
  useEffect(() => { form.setValue("waybill", null); }, [form, sourceKey, type, batchId]);
  const waiting = type === null || !batchId ? "Choose the type and the batch first." : loading ? "Loading who has this batch…" : history && sources.length === 0 ? "No packs of this batch can be recorded under this type." : null;
  const fields: WizardField<Values>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "type", label: "Exception Type", required: true, options: types },
    { type: InputTypes.SELECT, mode: "single", source: "async", name: "batch", label: "Affected Batch / Lot", required: true, loadOptions: batches, searchPlaceholder: "Type the batch number" },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "source", label: type === null || needsCustomer(type) ? "Customer" : "Customer, or our own store", required: true, className: "md:col-span-2", disabled: sources.length === 0,
      options: sources.map((item) => ({ value: item.key, label: item.label })), description: waiting ?? "Who has the packs now, and how many." },
    ...(waybills.length > 0 ? [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "waybill", label: type === batchRecall ? "Original Waybill" : "Original Waybill (if applicable)", required: type === batchRecall,
      className: "md:col-span-2", options: waybills } satisfies WizardField<Values>] : []),
    { type: InputTypes.NUMBER, name: "packs", label: "Quantity (Packs)", required: true, min: 1, step: 1,
      ...(source ? { description: packs && packs > 0 ? `${formatShippers(shipperSplit(packs, source.perShipper))} of ${formatCount(source.packs)} packs` : `At most ${formatCount(source.packs)} packs` } : {}) },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, rows: 2, className: "md:col-span-2" },
    { type: InputTypes.TEXTAREA, name: "notes", label: "Notes", rows: 2, className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    setMessage("");
    if (type === null || !source || values.packs === null) { form.setError("source", { message: "Choose one" }); return; }
    const waybill = waybills.find((item) => item.value === values.waybill?.value) ?? null;
    if (type === batchRecall && !waybill) { form.setError("waybill", { message: "Choose the waybill the recalled packs left on" }); return; }
    if (values.packs > source.packs) { form.setError("packs", { message: `Enter at most ${formatCount(source.packs)} packs` }); return; }
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const result = await log({ ...exceptionAudit, domainEntitiesFinishedGoodsLogFinishedGoodsExceptionRequest: { type, finishedGoodsTransferNoteId: source.noteId, customerId: source.customerId,
      packingListId: waybill?.packingListId ?? null, originalWaybill: waybill?.waybill ?? null, packs: values.packs, reason: values.reason, notes: values.notes || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Exception recorded. The packs are in restricted stock.");
    onClose();
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !logging.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>Log Return, Recall, or Rework</DialogTitle>
        <DialogDescription>The packs stay in restricted stock until someone decides what happens to them. The customer is not charged again.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-3">
          <FormWizard form={form} fields={fields} className="md:grid-cols-2" />
          {history?.recallOpen && type !== null && type !== batchRecall ? <p role="status" className="rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm">
            This batch is being recalled ({history.recallCode}). Record packs that customers return as Batch Recall.</p> : null}
          {error || message ? <p role="alert" className="text-sm text-destructive">{message || error}</p> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={logging.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={logging.isLoading || !permission.allowed}>{logging.isLoading ? <><Spinner />Recording…</> : "Record Exception"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
