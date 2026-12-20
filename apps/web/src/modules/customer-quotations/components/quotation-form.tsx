import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import type { PageCrumb } from "@/shared/navigation/page-breadcrumbs";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { useCustomerChoices } from "../hooks/use-customer-choices";
import { useProductChoices } from "../hooks/use-product-choices";
import { useQuotationSave, type SaveKind } from "../hooks/use-quotation-save";
import { quotationPath } from "../lib/quotations";
import { emptyQuotationLine, quotationFormSchema, type QuotationFormValues } from "../schemas/quotation-schema";
import { QuotationLine } from "./quotation-line";

export interface QuotationFormProps {
  title: string;
  crumbs: readonly PageCrumb[];
  defaults: QuotationFormValues;
  /** The quotation being edited, with whether it is already submitted; null for a new one. */
  editing: { id: string; submitted: boolean } | null;
  /** In Customer Management the customer is already chosen. */
  customerFixed: boolean;
  cancelTo: string;
}

/** Create Quotation and Edit Quotation: customer, dates, product lines and order notes. */
export function QuotationForm({ title, crumbs, defaults, editing, customerFixed, cancelTo }: QuotationFormProps) {
  const navigate = useNavigate();
  const customers = useCustomerChoices();
  const choices = useProductChoices();
  const { save, message, saving, allowed } = useQuotationSave(editing?.id ?? null);
  const [done, setDone] = useState(false);
  const form = useForm<QuotationFormValues>({ resolver: zodResolver(quotationFormSchema), defaultValues: defaults });
  const lines = useFieldArray({ control: form.control, name: "lines" });
  const errors = form.formState.errors;
  const header: WizardField<QuotationFormValues>[] = [
    { type: InputTypes.SELECT, name: "customer", label: "Customer", mode: "single", source: "async", loadOptions: customers, required: true, placeholder: "Search for a customer", disabled: customerFixed || Boolean(editing?.submitted) },
    { type: InputTypes.DATE, name: "quotationDate", label: "Quotation Date", required: true },
    { type: InputTypes.DATE, name: "requiredDeliveryDate", label: "Required Delivery Date", required: true },
  ];
  const notes: WizardField<QuotationFormValues>[] = [{ type: InputTypes.TEXTAREA, name: "notes", label: "Order Notes", rows: 3 }];
  const run = (kind: SaveKind) => form.handleSubmit(async (values) => {
    const id = await save(values, kind);
    if (!id) return;
    toast.success(kind === "submit" ? "Quotation submitted and production orders generated" : kind === "changes" ? "Quotation and production orders updated" : "Quotation saved as a draft");
    setDone(true);
    void navigate(quotationPath(id));
  });
  return <form noValidate onSubmit={(event) => { event.preventDefault(); }} className="min-w-0 space-y-4">
    <UnsavedChangesGuard when={form.formState.isDirty && !saving && !done} />
    <PageHeader title={title} crumbs={crumbs} actions={<>
      <Button type="button" variant="outline" disabled={saving} onClick={() => void navigate(cancelTo)}>Cancel</Button>
      {editing?.submitted ? <Button type="button" disabled={saving || !allowed.changes} onClick={() => void run("changes")()}>{saving ? <><Spinner />Saving…</> : "Save changes"}</Button> : <>
        <Button type="button" variant="outline" disabled={saving || !allowed.draft} onClick={() => void run("draft")()}>Save as Draft</Button>
        <Button type="button" disabled={saving || !allowed.submit} onClick={() => void run("submit")()}>{saving ? <><Spinner />Saving…</> : "Submit & generate production orders"}</Button></>}
    </>} />
    {editing?.submitted ? <p role="status" className="rounded-md border bg-muted/50 p-3 text-sm">This quotation is submitted. Saving changes its production orders: added products go to their department's order, and quantities can be raised, lowered or removed down to what is already on packing lists.</p> : null}
    <section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={header} className="md:grid-cols-3" /></section>
    <section className="space-y-2">
      <h2 className="text-sm font-semibold">Product Lines</h2>
      <ul className="space-y-2">{lines.fields.map((field, index) => <QuotationLine key={field.id} form={form} index={index} choices={choices} onRemove={lines.fields.length > 1 ? () => lines.remove(index) : null} />)}</ul>
      {errors.lines?.message ?? errors.lines?.root?.message ? <p role="alert" className="text-sm text-destructive">{errors.lines?.message ?? errors.lines?.root?.message}</p> : null}
      <Button type="button" size="sm" variant="outline" onClick={() => lines.append(emptyQuotationLine())}><Plus />Add product</Button>
    </section>
    <section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={notes} /></section>
    {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
  </form>;
}
