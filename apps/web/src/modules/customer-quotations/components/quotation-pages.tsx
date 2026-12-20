import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formDate } from "@/shared/format/date-boundary";
import { DetailPageSkeleton, FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useQuotationQuery } from "../api/quotation-api";
import { audit, createQuotationPath, customerOrdersPath, quotationPath, quotationStatuses } from "../lib/quotations";
import { emptyQuotationLine, quotationSchema, type Quotation, type QuotationFormValues } from "../schemas/quotation-schema";
import { QuotationDetail } from "./quotation-detail";
import { QuotationForm } from "./quotation-form";
import { QuotationList } from "./quotation-list";

const ordersCrumb = { label: "Customer Orders", to: customerOrdersPath };
const today = () => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), now.getDate()); };
const blank = (customer: QuotationFormValues["customer"]): QuotationFormValues =>
  ({ customer, quotationDate: today(), requiredDeliveryDate: null, lines: [emptyQuotationLine()], notes: "" });

/** CRM → Customer Orders: Customer Quotations & Orders for every customer. */
export function CustomerOrdersPage() {
  return <section className="page-fill">
    <div><p className="eyebrow">CRM</p><h1 className="text-xl font-semibold">Customer Quotations &amp; Orders</h1></div>
    <QuotationList createTo={createQuotationPath} searchLabel="customer quotations" />
  </section>;
}

/** Create Quotation from CRM → Customer Orders, choosing the customer. */
export function CreateQuotationPage() {
  const defaults = useMemo(() => blank(null), []);
  return <QuotationForm title="Create Quotation" crumbs={[ordersCrumb, { label: "Create Quotation" }]} defaults={defaults} editing={null} customerFixed={false} cancelTo={customerOrdersPath} />;
}

/** Create Quotation from Customer Management, with the customer already chosen. */
export function CustomerQuotationCreatePage({ customerId, customerName, customerPath }: { customerId: string; customerName: string; customerPath: string }) {
  const defaults = useMemo(() => blank({ value: customerId, label: customerName }), [customerId, customerName]);
  return <QuotationForm title="Create Quotation" crumbs={[{ label: "Customers", to: "/crm/customers" }, { label: customerName, to: customerPath }, { label: "Create Quotation" }]}
    defaults={defaults} editing={null} customerFixed cancelTo={customerPath} />;
}

function useQuotation() {
  const { id = "" } = useParams();
  const query = useQuotationQuery({ ...audit, id }, { skip: !id });
  const quotation = useMemo((): Quotation | null => { const parsed = quotationSchema.safeParse(query.data ?? null); return parsed.success ? parsed.data : null; }, [query.data]);
  return { query, quotation };
}

function Unavailable({ error, onRetry }: { error: string; onRetry: () => void }) {
  return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center">
    <h1 className="text-lg font-semibold">Quotation unavailable</h1><p className="text-sm text-muted-foreground">{error}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={onRetry}>Retry</Button><Button asChild size="sm"><Link to={customerOrdersPath}>Customer Orders</Link></Button></div></div>;
}

export function QuotationDetailPage() {
  const { query, quotation } = useQuotation();
  if (query.isLoading) return <DetailPageSkeleton label="Loading quotation" groups={3} />;
  if (!quotation) return <Unavailable error={query.error ? apiErrorMessage(query.error) : "The server returned a quotation the app could not read."} onRetry={() => void query.refetch()} />;
  return <QuotationDetail quotation={quotation} crumbs={[ordersCrumb, { label: quotation.code ?? "Quotation" }]} />;
}

/** Edit Quotation: a draft, or a submitted quotation whose changes go to its production orders. */
export function EditQuotationPage() {
  const { query, quotation } = useQuotation();
  const defaults = useMemo((): QuotationFormValues | null => quotation ? {
    customer: { value: quotation.customerId, label: quotation.customerName ?? "Customer" },
    quotationDate: formDate(quotation.quotationDate), requiredDeliveryDate: formDate(quotation.requiredDeliveryDate), notes: quotation.notes ?? "",
    lines: quotation.lines.map((line) => ({ product: { value: line.productId, label: [line.productName, line.productCode].filter(Boolean).join(" · ") || "Product" },
      packing: { value: line.productPackingId, label: line.packingStyle ?? "Packing style" }, perShipper: line.packPerShipper,
      shippers: line.packPerShipper > 0 ? line.shippers : Number.NaN, loose: line.loose })),
  } : null, [quotation]);
  if (query.isLoading) return <FormPageSkeleton label="Loading quotation" />;
  if (!quotation || !defaults) return <Unavailable error={query.error ? apiErrorMessage(query.error) : "The server returned a quotation the app could not read."} onRetry={() => void query.refetch()} />;
  const code = quotation.code ?? "Quotation";
  return <QuotationForm key={quotation.id} title={`Edit Quotation ${code}`} crumbs={[ordersCrumb, { label: code, to: quotationPath(quotation.id) }, { label: "Edit" }]} defaults={defaults}
    editing={{ id: quotation.id, submitted: quotation.status !== quotationStatuses.draft }} customerFixed={false} cancelTo={quotationPath(quotation.id)} />;
}

