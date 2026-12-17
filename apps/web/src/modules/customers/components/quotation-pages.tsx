import { useEffect, useMemo, useState } from "react";
import { PackQuantity } from "@/shared/packing/pack-quantity";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm, useWatch, type UseFormReturn } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ApprovalAssignee } from "@/shared/approvals/approval-assignee";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmActionDialog } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { utcBoundary } from "@/shared/format/date-boundary";
import { formatDate } from "@/shared/format/dates";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { formatMoney } from "@/shared/procurement/price";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useCreateCustomerQuotationMutation, useGetCustomerProfileQuery, useGetCustomerQuotationQuery, useLazyResolveQuotationPriceQuery, useSendCustomerQuotationMutation } from "../api/customer-api";
import { useProductChoices } from "../hooks/use-product-choices";
import { emptyLine, Line } from "./quotation-line";
import { QuotationRevisions } from "./quotation-revisions";
import { generateDepartmentOrdersPath } from "@/modules/department-orders/public";
import { amendQuotationPath, approvalStatusLabels, customerPath, pendingAmendment, customerPermissions, customersPath, lineTotal, quotationNextStep, quotationPath, quotationStatusLabels } from "../lib/customers";
import { profileSchema, quotationFormSchema, quotationSchema, orderedPacks, type CustomerQuotation, type QuotationFormValues, type QuotationLineValues } from "../schemas/customer-schema";

/** Drafts a quotation for a customer. It is saved as a draft and submitted for approval from its own page. */
export function CreateQuotationPage() {
  const { id: customerId = "" } = useParams();
  const navigate = useNavigate();
  const profileQuery = useGetCustomerProfileQuery(customerId, { skip: !customerId });
  const profile = useMemo(() => { const parsed = profileSchema.safeParse(profileQuery.data ?? null); return parsed.success ? parsed.data : null; }, [profileQuery.data]);
  const currency = profile?.currency?.symbol ?? null;
  const choices = useProductChoices();
  const [create, mutation] = useCreateCustomerQuotationMutation();
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const form = useForm<QuotationFormValues>({ resolver: zodResolver(quotationFormSchema), defaultValues: { code: "", reason: "", validUntil: null, items: [emptyLine()] } });
  const errors = form.formState.errors;
  const lines = useFieldArray({ control: form.control, name: "items" });
  const items = useWatch({ control: form.control, name: "items" });
  const totals = items.map((line) => { const packs = orderedPacks(line); return lineTotal(packs > 0 ? packs : null, Number.isNaN(line.unitPrice) ? null : line.unitPrice, line.discount); });
  const total = totals.every((value) => value !== null) ? totals.reduce<number>((sum, value) => sum + (value ?? 0), 0) : null;
  const header: WizardField<QuotationFormValues>[] = [
    { type: InputTypes.TEXT, name: "code", label: "Quotation number", required: true },
    { type: InputTypes.DATE, name: "validUntil", label: "Valid until", required: true, minDate: new Date() },
  ];
  const submit = form.handleSubmit(async (values) => {
    setMessage("");
    if (!values.validUntil) return;
    const result = await create({ customerId, body: { code: values.code, validUntil: utcBoundary(values.validUntil, true),
      items: values.items.flatMap((line) => line.product && line.packing ? [{ productId: line.product.value, productPackingId: line.packing.value, quantity: orderedPacks(line), ...(Number.isNaN(line.unitPrice) ? {} : { unitPrice: line.unitPrice }), discountPercent: line.discount }] : []) } });
    if ("error" in result) { const reason = apiErrorMessage(result.error); if (/code/i.test(reason) && /exist/i.test(reason)) form.setError("code", { message: "A quotation with this number already exists" }); else setMessage(reason); return; }
    toast.success("Quotation saved as a draft");
    setSaved(true);
    void navigate(typeof result.data === "string" && result.data ? quotationPath(result.data) : customerPath(customerId));
  });
  const saving = mutation.isLoading;
  return <form noValidate onSubmit={(event) => void submit(event)} className="min-w-0 space-y-4">
    <UnsavedChangesGuard when={form.formState.isDirty && !saving && !saved} />
    <PageHeader title="New quotation" crumbs={[{ label: "Customers", to: customersPath }, { label: profile?.name ?? "Customer", to: customerPath(customerId) }, { label: "New quotation" }]}
      actions={<><Button type="button" variant="outline" disabled={saving} onClick={() => void navigate(customerPath(customerId))}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? <><Spinner />Saving…</> : "Save draft"}</Button></>} />
    <section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={header} className="md:grid-cols-2" /></section>
    <section className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">Items</h2>
        {profile && !currency ? <p className="w-full text-xs text-muted-foreground">This customer has no preferred currency, so the quotation is raised in the currency its prices are in. Prices in different currencies are refused, not converted.</p> : null}
        <span role="status" className="text-sm">Quotation value <span className="font-semibold">{total === null ? "not complete" : formatMoney(total, currency)}</span></span></div>
      <ul className="space-y-2">{lines.fields.map((field, index) => <Line key={field.id} form={form} index={index} customerId={customerId} currency={currency} choices={choices} onRemove={lines.fields.length > 1 ? () => lines.remove(index) : null} />)}</ul>
      {errors.items?.message ?? errors.items?.root?.message ? <p role="alert" className="text-sm text-destructive">{errors.items?.message ?? errors.items?.root?.message}</p> : null}
      <Button type="button" size="sm" variant="outline" onClick={() => lines.append(emptyLine())}><Plus />Add item</Button>
    </section>
    {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
  </form>;
}

type QuotationLine = CustomerQuotation["items"][number];
const column = dataTableColumns<QuotationLine>();

function Detail({ quotation }: { quotation: CustomerQuotation }) {
  const { has } = useAccess();
  const [send] = useSendCustomerQuotationMutation();
  const [confirming, setConfirming] = useState<"send" | null>(null);
  const step = quotationNextStep(quotation);
  const amendable = quotation.status === 5 && !quotation.supersededAt && !pendingAmendment(quotation.revisions);
  const currency = quotation.currency;
  const columns = useMemo(() => column.columns([
    column.accessor("product", { header: "Product", cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.product}</div><div className="text-xs text-muted-foreground">{row.original.packing ?? "No packing style"}</div></div> }),
    column.accessor("quantity", { header: "Quantity", size: 190, cell: ({ row }) => <PackQuantity packs={row.original.quantity} split={{ shippers: row.original.shippers, loose: row.original.loose }} /> }),
    column.accessor("unitPrice", { header: "Price per pack", size: 150, cell: ({ row }) => formatMoney(row.original.unitPrice, currency) }),
    column.accessor("discount", { header: "Discount", size: 110, cell: ({ row }) => `${row.original.discount}%` }),
    column.accessor("total", { header: "Total", size: 160, cell: ({ row }) => <span className="font-medium">{formatMoney(row.original.total, currency)}</span> }),
  ]), [currency]);
  const back = quotation.customerId ? customerPath(quotation.customerId) : customersPath;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`Quotation ${quotation.code}`} crumbs={[{ label: "Customers", to: customersPath }, { label: quotation.customerName, to: back }, { label: quotation.code }]} actions={<>
      {step.action === "send" && has(customerPermissions.createQuotation) ? <Button type="button" size="sm" onClick={() => setConfirming("send")}>Submit for approval</Button> : null}
      {/* Production orders are generated in CRM → Production Orders, not from the customer's records; this opens that page with the quotation chosen. */}
      {step.action === "convert" && has(customerPermissions.convertQuotation) && has(customerPermissions.viewOrders) ? <Button asChild size="sm">
        <Link to={generateDepartmentOrdersPath} state={{ quotationId: quotation.id }}>Generate production order</Link></Button> : null}
      {/* The customer changes an ordered quotation by amending it; one amendment waits for approval at a time. */}
      {amendable && has(customerPermissions.amendQuotation) ? <Button asChild size="sm" variant="outline"><Link to={amendQuotationPath(quotation.amendsQuotationId ?? quotation.id)}>Amend order</Link></Button> : null}
    </>} />
    <div className="flex flex-wrap items-center gap-2"><Badge variant={quotation.status === 3 ? "destructive" : quotation.status === 2 ? "default" : "outline"}>{quotationStatusLabels[quotation.status] ?? "Unknown"}</Badge>
      {quotation.status === 1 ? <ApprovalAssignee modelType="CustomerQuotation" modelId={quotation.id} /> : null}
      <span className="text-sm text-muted-foreground">{quotation.customerName} · valid until {formatDate(quotation.validUntil) ?? "a date not recorded"}</span>
      <span className="ml-auto text-lg font-semibold">{formatMoney(quotation.total, currency)}</span></div>
    <p role="status" className="rounded-md border bg-muted/50 p-3 text-sm">{step.note}{quotation.status === 1 ? <> <Link className="text-primary underline-offset-2 hover:underline" to="/qa/pending-approvals">Open pending approvals</Link></> : null}</p>
    {quotation.amendmentReason ? <p className="text-sm"><span className="font-medium">Customer's change:</span> {quotation.amendmentReason}</p> : null}
    {quotation.supersededAt ? <p role="status" className="text-sm text-muted-foreground">Superseded by a later amendment on {formatDate(quotation.supersededAt) ?? "a date not recorded"}; the customer order no longer has these lines.</p> : null}
    <ClientDataTable label="Quotation items" columns={columns} rows={quotation.items} getRowId={(row) => row.id} fill={false} emptyTitle="No items on this quotation" />
    <QuotationRevisions quotation={quotation} />
    <section className="space-y-2 rounded-lg border bg-card p-4"><h2 className="text-sm font-semibold">Approval trail</h2>
      {quotation.approvals.length === 0 ? <p className="text-sm text-muted-foreground">No approval stages recorded yet.</p>
        : <ol className="divide-y">{quotation.approvals.map((stage) => <li key={stage.id} className="flex items-center justify-between gap-3 py-2 text-sm"><div className="min-w-0"><p className="font-medium">Stage {stage.order}{stage.required ? " · required" : ""}</p>
          <p className="break-words text-xs text-muted-foreground">{stage.comments ?? "No comments"}</p></div><Badge variant={stage.status === 2 ? "destructive" : stage.status === 1 ? "default" : "outline"}>{approvalStatusLabels[stage.status] ?? "Unknown"}</Badge></li>)}</ol>}</section>
    {confirming === "send" ? <ConfirmActionDialog require={customerPermissions.createQuotation} destructive={false} title={`Submit ${quotation.code} for approval?`} description="It goes to its approval stages and can no longer be changed." confirmLabel="Submit for approval" busyLabel="Submitting…" onClose={() => setConfirming(null)}
      onConfirm={async () => { const result = await send(quotation.id); if ("error" in result) return apiErrorMessage(result.error); toast.success(`${quotation.code} submitted for approval`); return null; }} /> : null}
  </article>;
}

/** One quotation: its lines, its approval trail, and what can be done with it next. */
export function QuotationDetailPage() {
  const { id = "" } = useParams();
  const query = useGetCustomerQuotationQuery(id, { skip: !id });
  const quotation = useMemo(() => { const parsed = quotationSchema.safeParse(query.data ?? null); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading quotation" groups={3} />;
  if (!quotation) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center">
    <h1 className="text-lg font-semibold">Quotation unavailable</h1><p className="text-sm text-muted-foreground">{query.error ? apiErrorMessage(query.error) : "The server returned a quotation the app could not read."}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button><Button asChild size="sm"><Link to={customersPath}>Customers</Link></Button></div></div>;
  return <Detail quotation={quotation} />;
}
