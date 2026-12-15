import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { utcBoundary } from "@/shared/format/date-boundary";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useAmendCustomerQuotationMutation, useGetCustomerQuotationQuery } from "../api/customer-api";
import { useProductChoices } from "../hooks/use-product-choices";
import { currentRevision, customerPermissions, customersPath, pendingAmendment, quotationPath } from "../lib/customers";
import { amendmentFormSchema, orderedPacks, quotationSchema, type CustomerQuotation, type QuotationFormValues } from "../schemas/customer-schema";
import { emptyLine, Line } from "./quotation-line";

const header: WizardField<QuotationFormValues>[] = [
  { type: InputTypes.TEXTAREA, name: "reason", label: "Why the customer changed the order", required: true, className: "md:col-span-2" },
  { type: InputTypes.DATE, name: "validUntil", label: "Valid until", required: true, minDate: new Date() },
];
// The amendment starts with the order's validity while it is still ahead; otherwise a date must be chosen.
const stillValid = (value: string | null) => value && new Date(value) > new Date() ? new Date(value) : null;
const lineKey = (productId: string | null | undefined, packingId: string | null | undefined) => `${productId ?? ""}|${packingId ?? ""}`;

function AmendForm({ root, current }: { root: CustomerQuotation; current: CustomerQuotation }) {
  const navigate = useNavigate();
  const permission = usePermissionAction(customerPermissions.amendQuotation);
  const choices = useProductChoices();
  const [amend, mutation] = useAmendCustomerQuotationMutation();
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  // The order's lines as they stand: an unchanged price is left out of the request, so the order keeps its price-list link.
  const prices = useMemo(() => new Map(current.items.map((line) => [lineKey(line.productId, line.packingId), line.unitPrice])), [current.items]);
  const form = useForm<QuotationFormValues>({ resolver: zodResolver(amendmentFormSchema), defaultValues: { code: "", reason: "", validUntil: stillValid(current.validUntil),
    items: current.items.flatMap((line) => line.productId && line.packingId ? [{ product: { value: line.productId, label: line.product }, packing: { value: line.packingId, label: line.packing ?? "Packing style" },
      perShipper: line.perShipper, shippers: line.shippers, loose: line.loose, unitPrice: line.unitPrice, discount: line.discount, fromAgreement: null }] : []) } });
  const lines = useFieldArray({ control: form.control, name: "items" });
  const errors = form.formState.errors;
  const submit = form.handleSubmit(async (values) => {
    setMessage("");
    if (!values.validUntil) return;
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const items = values.items.flatMap((line) => {
      if (!line.product || !line.packing) return [];
      const before = prices.get(lineKey(line.product.value, line.packing.value));
      const price = Number.isNaN(line.unitPrice) || line.unitPrice === before ? {} : { unitPrice: line.unitPrice };
      return [{ productId: line.product.value, productPackingId: line.packing.value, quantity: orderedPacks(line), ...price, discountPercent: line.discount }];
    });
    const result = await amend({ id: root.id, body: { reason: values.reason.trim(), validUntil: utcBoundary(values.validUntil, true), items } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("The amendment was sent for approval");
    setSaved(true);
    void navigate(quotationPath(result.data || root.id));
  });
  const saving = mutation.isLoading;
  return <form noValidate onSubmit={(event) => void submit(event)} className="min-w-0 space-y-4">
    <UnsavedChangesGuard when={form.formState.isDirty && !saving && !saved} />
    <PageHeader title={`Amend order · ${root.code}`} crumbs={[{ label: "Customers", to: customersPath }, { label: root.code, to: quotationPath(root.id) }, { label: "Amend" }]}
      actions={<><Button type="button" variant="outline" disabled={saving} onClick={() => void navigate(quotationPath(root.id))}>Cancel</Button>
        <Button type="submit" disabled={saving || !permission.allowed}>{saving ? <><Spinner />Sending…</> : "Send for approval"}</Button></>} />
    <p role="status" className="rounded-md border bg-muted/50 p-3 text-sm">List every line the customer's order should now have, starting from {current.code}. Once approved, the customer order changes and any packing list still on site must be revised; fulfilment then starts again. Packs that have left cannot be removed, and once packing has started an increase must already be in finished goods stock.</p>
    <section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={header} className="md:grid-cols-3" /></section>
    <section className="space-y-2"><h2 className="text-sm font-semibold">Items</h2>
      <ul className="space-y-2">{lines.fields.map((field, index) => <Line key={field.id} form={form} index={index} customerId={root.customerId ?? ""} currency={root.currency} choices={choices} onRemove={lines.fields.length > 1 ? () => lines.remove(index) : null} />)}</ul>
      {errors.items?.message ?? errors.items?.root?.message ? <p role="alert" className="text-sm text-destructive">{errors.items?.message ?? errors.items?.root?.message}</p> : null}
      <Button type="button" size="sm" variant="outline" onClick={() => lines.append(emptyLine())}><Plus />Add item</Button></section>
    {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
  </form>;
}

const read = (data: unknown) => { const parsed = quotationSchema.safeParse(data ?? null); return parsed.success ? parsed.data : null; };

/** The customer's change to a quotation already made into their order, sent for approval as its next revision. */
export function AmendQuotationPage() {
  const { id = "" } = useParams();
  const rootQuery = useGetCustomerQuotationQuery(id, { skip: !id });
  const root = useMemo(() => read(rootQuery.data), [rootQuery.data]);
  const currentId = root ? currentRevision(root.revisions)?.id ?? root.id : "";
  const currentQuery = useGetCustomerQuotationQuery(currentId, { skip: !currentId || currentId === root?.id });
  const current = useMemo(() => currentId === root?.id ? root : read(currentQuery.data), [currentId, root, currentQuery.data]);
  if (rootQuery.isLoading || currentQuery.isLoading) return <FormPageSkeleton label="Loading quotation" />;
  const refusal = !root ? (rootQuery.error ? apiErrorMessage(rootQuery.error) : "The server returned a quotation the app could not read.")
    : root.amendsQuotationId ? "Amend the original quotation, not one of its amendments."
    : root.status !== 5 ? "Only a quotation made into a customer order is amended. Change a quotation before it is ordered instead."
    : pendingAmendment(root.revisions) ? "An amendment of this order is already waiting for approval." : !current ? "The order's current lines could not be read." : null;
  if (refusal || !root || !current) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center"><h1 className="text-lg font-semibold">This order cannot be amended now</h1>
    <p className="text-sm text-muted-foreground">{refusal}</p><Button asChild size="sm"><Link to={root ? quotationPath(root.id) : customersPath}>Back</Link></Button></div>;
  return <AmendForm root={root} current={current} />;
}
