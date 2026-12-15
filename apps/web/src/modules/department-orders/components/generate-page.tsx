import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useGetApiV1DepartmentProductionOrdersSourcesQuery, usePostApiV1DepartmentProductionOrdersMutation, usePostApiV1DepartmentProductionOrdersPreviewMutation } from "../api/department-order-api";
import { useBatchEstimates } from "../hooks/use-batch-estimates";
import { departmentOrderPermissions, departmentOrderViews, readGenerateStart } from "../lib/department-orders";
import { generationSchema, previewSchema, sourcesSchema, type DepartmentOrder, type OrderSource } from "../schemas/department-order-schema";
import { ProductLines } from "./product-lines";

const audit = departmentOrderViews.crm.audit;
const toggled = (set: ReadonlySet<string>, id: string): Set<string> => { const next = new Set(set); if (next.has(id)) next.delete(id); else next.add(id); return next; };

function SourceList({ title, empty, sources, chosen, onToggle, validity }: { title: string; empty: string; sources: readonly OrderSource[]; chosen: ReadonlySet<string>; onToggle: (id: string) => void; validity: boolean }) {
  return <section aria-label={title} className="space-y-2">
    <h2 className="text-base font-semibold">{title}</h2>
    {sources.length === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : <ul className="divide-y rounded-md border">{sources.map((source) => {
      const departments = [...new Set(source.lines.map((line) => line.department.name))].sort();
      return <li key={source.id}><label className="flex cursor-pointer items-start gap-3 px-3 py-2 hover:bg-muted/50">
        <Checkbox checked={chosen.has(source.id)} onCheckedChange={() => onToggle(source.id)} aria-label={`${source.customer.name} ${source.code}`} className="mt-0.5" />
        <span className="min-w-0 flex-1"><span className="font-medium">{source.customer.name}</span> · {source.code}
          <span className="block text-xs text-muted-foreground">{source.lines.length} {source.lines.length === 1 ? "product" : "products"} · {departments.join(", ")}
            {validity && source.validUntil ? ` · valid until ${formatDate(source.validUntil) ?? "–"}` : ""}</span></span>
      </label></li>;
    })}</ul>}
  </section>;
}

function PreviewLines({ order }: { order: DepartmentOrder }) {
  const estimates = useBatchEstimates(order.lines, audit);
  return <ProductLines lines={order.lines} estimates={estimates} linkOrders={false} />;
}

/**
 * Management chooses approved quotations (and customer orders not yet sent to a department), checks what each
 * department will be asked for, then generates one production order per department.
 */
export function GenerateDepartmentOrdersPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const permission = usePermissionAction(departmentOrderPermissions.generate);
  const query = useGetApiV1DepartmentProductionOrdersSourcesQuery(audit);
  const sources = useMemo(() => { const parsed = sourcesSchema.safeParse(query.data ?? null); return parsed.success ? parsed.data : null; }, [query.data]);
  const [quotations, setQuotations] = useState<ReadonlySet<string>>(() => { const start = readGenerateStart(location.state as object | null); return new Set(start ? [start] : []); });
  const [orders, setOrders] = useState<ReadonlySet<string>>(new Set());
  const [preview, setPreview] = useState<{ key: string; orders: DepartmentOrder[] } | null>(null);
  const [message, setMessage] = useState("");
  const [runPreview, previewing] = usePostApiV1DepartmentProductionOrdersPreviewMutation();
  const [generate, generating] = usePostApiV1DepartmentProductionOrdersMutation();
  const request = { quotationIds: [...quotations].sort(), customerOrderIds: [...orders].sort() };
  const key = JSON.stringify(request);
  const current = preview?.key === key ? preview.orders : null;
  const nothing = quotations.size + orders.size === 0;

  const show = async () => {
    setMessage("");
    const result = await runPreview({ ...audit, domainEntitiesProductionOrdersGenerateDepartmentProductionOrdersRequest: request });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    const parsed = previewSchema.safeParse(result.data);
    if (!parsed.success) { setMessage("The server returned a preview the app could not read."); return; }
    setPreview({ key, orders: parsed.data });
  };
  const confirm = async () => {
    setMessage("");
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const result = await generate({ ...audit, domainEntitiesProductionOrdersGenerateDepartmentProductionOrdersRequest: request });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    const parsed = generationSchema.safeParse(result.data);
    const made = parsed.success ? parsed.data : null;
    toast.success(made ? `${made.orders.length} production ${made.orders.length === 1 ? "order" : "orders"} generated (${made.generationCode})` : "Production orders generated");
    void navigate(departmentOrderViews.crm.list);
  };

  if (query.isLoading) return <FormPageSkeleton label="Loading quotations" />;
  if (!sources) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center"><h1 className="text-lg font-semibold">Quotations unavailable</h1>
    <p className="text-sm text-muted-foreground">{query.error ? apiErrorMessage(query.error) : "The server returned quotations the app could not read."}</p>
    <Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div>;
  return <article className="min-w-0 space-y-4">
    <PageHeader title="Generate production orders" crumbs={[{ label: "Production orders", to: departmentOrderViews.crm.list }, { label: "Generate" }]} />
    <p className="text-sm text-muted-foreground">Choose the approved quotations to produce. Each department gets one production order with every chosen customer's demand for its products; each customer keeps their own customer order, at their quotation's prices.</p>
    <div className="grid gap-4 lg:grid-cols-2">
      <SourceList title="Approved quotations" empty="No approved quotation is waiting to be ordered." sources={sources.quotations} chosen={quotations} validity onToggle={(id) => setQuotations((set) => toggled(set, id))} />
      <SourceList title="Customer orders not yet sent to a department" empty="Every customer order is already on a production order." sources={sources.customerOrders} chosen={orders} validity={false} onToggle={(id) => setOrders((set) => toggled(set, id))} />
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="outline" disabled={nothing || previewing.isLoading} onClick={() => void show()}>{previewing.isLoading ? <><Spinner />Working out…</> : "Preview production orders"}</Button>
      <Button type="button" disabled={!current || generating.isLoading} title={current ? undefined : "Preview the chosen quotations first."} onClick={() => void confirm()}>
        {generating.isLoading ? <><Spinner />Generating…</> : current ? `Generate ${current.length} production ${current.length === 1 ? "order" : "orders"}` : "Generate production orders"}</Button>
      <Button asChild variant="ghost"><Link to={departmentOrderViews.crm.list}>Cancel</Link></Button>
    </div>
    {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
    {preview && !current ? <p className="text-sm text-muted-foreground">The choice has changed since the preview; preview again before generating.</p> : null}
    {current ? <section aria-label="Preview" className="space-y-4">
      <h2 className="text-base font-semibold">What each department will be asked for</h2>
      {current.map((order) => <div key={order.department.id ?? order.department.name} className="space-y-2">
        <h3 className="font-semibold">{order.department.name} <span className="font-normal text-muted-foreground">· {order.products} {order.products === 1 ? "product" : "products"} · {order.customers} {order.customers === 1 ? "customer" : "customers"}</span></h3>
        <PreviewLines order={order} />
      </div>)}
    </section> : null}
  </article>;
}
