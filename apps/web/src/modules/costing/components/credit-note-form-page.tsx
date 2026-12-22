import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { useCreateCreditNoteMutation } from "../api/credit-note-api";
import { useAgreementChoices } from "../hooks/use-costing-choices";
import { costingAudit } from "../lib/costing";
import { bottles, creditNoteFormSchema, creditNoteKeys, creditNotePath, creditNotesPath, packs, rework, salesReturn, type CreditNoteFormValues } from "../lib/credit-notes";
import { CreditNoteLinesEditor } from "./credit-note-lines-editor";

const title = "New credit note";

/** Prepares a credit note from the batches a customer was sent. Prices come from their invoices and are never typed. */
export function CreditNoteFormPage() {
  const navigate = useNavigate();
  const { has } = useAccess();
  const permission = usePermissionAction(creditNoteKeys.create);
  const { customers } = useAgreementChoices();
  const [create, creating] = useCreateCreditNoteMutation();
  const [message, setMessage] = useState("");
  const form = useForm<CreditNoteFormValues>({ resolver: zodResolver(creditNoteFormSchema), defaultValues: { customer: null, waybillNumbers: "", lines: [] } });
  const customer = form.watch("customer");
  const started = form.watch("lines").length > 0;
  const fields: WizardField<CreditNoteFormValues>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "async", name: "customer", label: "Customer", loadOptions: customers, required: true, disabled: started,
      ...(started ? { description: "Remove the batches below to change the customer." } : {}) },
    { type: InputTypes.TEXT, name: "waybillNumbers", label: "Return waybill number", required: true, description: "The waybill the goods came back on. Separate several numbers with commas." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.customer) return;
    setMessage("");
    const result = await create({ ...costingAudit, domainEntitiesCostingCreateCreditNoteRequest: { customerId: values.customer.value, waybillNumbers: values.waybillNumbers.trim(),
      lines: values.lines.map((line) => ({ packingListId: line.batch.packingListId, transferNoteId: line.batch.transferNoteId, quantity: line.quantity ?? 0,
        type: line.type === String(rework) ? rework : salesReturn, unit: line.unit === String(bottles) ? bottles : packs })) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Credit note sent for approval");
    if (has(creditNoteKeys.view)) void navigate(typeof result.data === "string" ? creditNotePath(result.data) : creditNotesPath);
    else form.reset();
  });
  return <article className="min-w-0 space-y-4">
    <PageHeader title={title} crumbs={[{ label: "Credit notes", to: creditNotesPath }, { label: title }]} />
    <form noValidate aria-label={title} onSubmit={(event) => void submit(event)} className="space-y-4">
      <section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={fields} className="md:grid-cols-2" /></section>
      <CreditNoteLinesEditor key={customer?.value ?? "none"} form={form} customerId={customer?.value ?? null} />
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" disabled={creating.isLoading} onClick={() => void navigate(creditNotesPath)}>Cancel</Button>
        <Button type="submit" disabled={creating.isLoading || !permission.allowed}>{creating.isLoading ? <><Spinner />Sending…</> : "Send for approval"}</Button>
      </div>
    </form>
  </article>;
}
