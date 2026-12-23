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
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { utcBoundary } from "@/shared/format/date-boundary";
import { formatCount, formatShippers, shipperSplit } from "@/shared/packing/packs";
import { useLogCustomerTransferMutation } from "../api/customer-transfers-api";
import { useTransferChoices } from "../hooks/use-transfer-choices";
import { customerTransferAudit, customerTransferKeys } from "../lib/customer-transfers";

const option = z.custom<SelectOption>().nullable().refine((value): boolean => Boolean(value), "Choose one");
const schema = z.object({ from: option, to: option, packs: z.number({ message: "Enter the packs" }).int("Enter whole packs").positive("Enter the packs").nullable().refine((value): boolean => value !== null, "Enter the packs"),
  date: z.date().nullable().refine((value): boolean => value !== null, "Enter the date"), reference: z.string().trim().max(100), notes: z.string().trim().max(2000) });
type Values = z.infer<typeof schema>;

/** Logs packs one customer passed to another, as they told us. No stock, invoice or balance changes. */
export function LogTransferDialog({ onClose }: { onClose: () => void }) {
  const permission = usePermissionAction(customerTransferKeys.log);
  const { holdings, customers, find } = useTransferChoices();
  const [log, logging] = useLogCustomerTransferMutation();
  const [message, setMessage] = useState("");
  const [today] = useState(() => new Date());
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { from: null, to: null, packs: null, date: today, reference: "", notes: "" } });
  const holding = find(form.watch("from")?.value);
  const packs = form.watch("packs");
  const fields: WizardField<Values>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "async", name: "from", label: "Batch and the customer who has it", required: true, loadOptions: holdings, searchPlaceholder: "Type the batch number", className: "md:col-span-2" },
    { type: InputTypes.SELECT, mode: "single", source: "async", name: "to", label: "Transferred to", required: true, loadOptions: customers, searchPlaceholder: "Search customers", className: "md:col-span-2" },
    { type: InputTypes.NUMBER, name: "packs", label: "Quantity (Packs)", required: true, min: 1, step: 1,
      ...(holding ? { description: packs && packs > 0 ? `${formatShippers(shipperSplit(packs, holding.packsPerShipper))} of ${formatCount(holding.heldPacks)} packs` : `At most ${formatCount(holding.heldPacks)} packs` } : {}) },
    { type: InputTypes.DATE, name: "date", label: "Date of transfer", required: true, maxDate: today },
    { type: InputTypes.TEXT, name: "reference", label: "Customer's reference", className: "md:col-span-2" },
    { type: InputTypes.TEXTAREA, name: "notes", label: "Notes", rows: 2, className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    setMessage("");
    if (!holding) { form.setError("from", { message: "Choose one" }); return; }
    if (!values.to || values.packs === null || !values.date) return;
    if (values.to.value === holding.customerId) { form.setError("to", { message: "Choose a different customer" }); return; }
    if (values.packs > holding.heldPacks) { form.setError("packs", { message: `Enter at most ${formatCount(holding.heldPacks)} packs` }); return; }
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const result = await log({ ...customerTransferAudit, domainEntitiesFinishedGoodsLogCustomerStockTransferRequest: { finishedGoodsTransferNoteId: holding.finishedGoodsTransferNoteId, fromCustomerId: holding.customerId,
      toCustomerId: values.to.value, packs: values.packs, transferredAt: utcBoundary(values.date), reference: values.reference || null, notes: values.notes || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`${formatCount(values.packs)} packs logged from ${holding.customerName ?? "the customer"} to ${values.to.label}`);
    onClose();
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !logging.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>Log Customer Transfer</DialogTitle><DialogDescription>Records who has the packs now. Invoices, balances and our stock do not change.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-3"><FormWizard form={form} fields={fields} className="md:grid-cols-2" />{message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}</DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={logging.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={logging.isLoading || !permission.allowed}>{logging.isLoading ? <><Spinner />Saving…</> : "Log transfer"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
