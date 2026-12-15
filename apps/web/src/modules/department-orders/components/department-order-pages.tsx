import { useEffect, useMemo, useState } from "react";
import { Plus, Printer } from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useGetApiV1DepartmentProductionOrdersByIdQuery, useGetApiV1DepartmentProductionOrdersQuery, useGetApiV1DepartmentQuery } from "../api/department-order-api";
import { useBatchEstimates } from "../hooks/use-batch-estimates";
import { departmentOrderPath, departmentOrderPermissions, departmentOrderViews, generateDepartmentOrdersPath, type DepartmentOrderView } from "../lib/department-orders";
import { departmentOrderRowsSchema, departmentOrderSchema, type DepartmentOrder, type DepartmentOrderRow } from "../schemas/department-order-schema";
import { CustomerFulfilment } from "./customer-fulfilment";
import { DepartmentOrderPrint } from "./department-order-print";
import { ProductLines } from "./product-lines";

const allDepartments = "all";
const column = dataTableColumns<DepartmentOrderRow>();
const columns = column.columns([
  column.accessor("code", { header: "Production order", size: 220, cell: ({ row }) => <span className="break-words font-medium">{row.original.code}</span> }),
  column.accessor((row) => row.department.name, { id: "department", header: "Department", size: 160 }),
  column.accessor((row) => row.createdAt ?? "", { id: "date", header: "Raised", size: 130, cell: ({ row }) => formatDate(row.original.createdAt) ?? "–" }),
  column.accessor("products", { header: "Products", size: 100 }),
  column.accessor("customers", { header: "Customers", size: 110 }),
  column.accessor("remaining", { header: "Still to make", size: 160, cell: ({ row }) => `${row.original.remaining.toLocaleString()} of ${row.original.ordered.toLocaleString()} packs` }),
  column.accessor("fulfilled", { header: "Status", size: 120, cell: ({ row }) => row.original.fulfilled ? <Badge>Fulfilled</Badge> : <Badge variant="outline">Active</Badge> }),
]);

/** Production departments, for management and the warehouse to choose from. */
function DepartmentChoice({ value, onChange, audit }: { value: string; onChange: (value: string) => void; audit: { module: string; subModule: string } }) {
  const query = useGetApiV1DepartmentQuery({ ...audit, type: 0, pageSize: 100 });
  const options = (query.data?.data ?? []).flatMap((item) => item.id ? [{ value: item.id, label: item.name ?? "Unnamed department" }] : []);
  return <Select value={value} onValueChange={onChange}>
    <SelectTrigger size="sm" className="w-56" aria-label="Department"><SelectValue placeholder="Department" /></SelectTrigger>
    <SelectContent><SelectItem value={allDepartments}>All departments</SelectItem>{options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
  </Select>;
}

/**
 * Department production orders. A production department sees its own (the server keeps it to them); management
 * and the warehouse choose a department. Active orders still have something to make or pack; fulfilled ones do not.
 */
export function DepartmentOrderListPage({ view }: { view: DepartmentOrderView }) {
  const settings = departmentOrderViews[view];
  const { has } = useAccess();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "fulfilled" ? "fulfilled" : "active";
  const department = settings.chooseDepartment ? params.get("department") ?? allDepartments : allDepartments;
  const set = (name: string, value: string) => setParams((current) => { const next = new URLSearchParams(current); next.set(name, value); return next; }, { replace: true });
  const [busy, setBusy] = useState(false);
  const search = usePageSearch("production orders", busy);
  const table = useServerTable({ pageSize: 50, resetKey: `${search}|${tab}|${department}` });
  const query = useGetApiV1DepartmentProductionOrdersQuery({ ...settings.audit, page: table.page, pageSize: table.pageSize, fulfilled: tab === "fulfilled",
    ...(department !== allDepartments ? { departmentId: department } : {}), ...(search.trim() ? { searchQuery: search } : {}) });
  const parsed = useMemo(() => query.data ? departmentOrderRowsSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  useEffect(() => { setBusy(query.isFetching); }, [query.isFetching]);
  return <section className="page-fill">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="eyebrow">{settings.eyebrow}</p><h1 className="text-xl font-semibold">Production orders</h1></div>
      <div className="flex flex-wrap items-center gap-2">
        {settings.chooseDepartment ? <DepartmentChoice value={department} onChange={(value) => set("department", value)} audit={settings.audit} /> : null}
        {view === "crm" && has(departmentOrderPermissions.generate) ? <Button asChild size="sm"><Link to={generateDepartmentOrdersPath}><Plus />Generate from quotations</Link></Button> : null}
      </div>
    </div>
    <Tabs value={tab} onValueChange={(value) => set("tab", value === "fulfilled" ? "fulfilled" : "active")}>
      <TabsList><TabsTrigger value="active">Active</TabsTrigger><TabsTrigger value="fulfilled">Fulfilled</TabsTrigger></TabsList>
    </Tabs>
    <ServerDataTable label="Production orders" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows}
      onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      onRowOpen={(row) => void navigate(departmentOrderPath(view, row.id))}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned production orders the app could not read." : null}
      emptyTitle={search.trim() ? "No production orders match this search" : tab === "fulfilled" ? "No fulfilled production orders" : "No active production orders"}
      emptyDescription={search.trim() ? "Search by order, customer, customer order or product." : view === "production" ? "Only your department's production orders are listed." : "Production orders are generated in CRM from approved quotations."} />
  </section>;
}

function Detail({ order, view }: { order: DepartmentOrder; view: DepartmentOrderView }) {
  const settings = departmentOrderViews[view];
  const estimates = useBatchEstimates(order.lines, settings.audit);
  const [printing, setPrinting] = useState(false);
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`Production order ${order.code}`} crumbs={[{ label: "Production orders", to: settings.list }, { label: order.code }]}
      actions={<Button type="button" size="sm" variant="outline" onClick={() => setPrinting(true)}><Printer />Print</Button>} />
    <div className="flex flex-wrap items-center gap-2">{order.fulfilled ? <Badge>Fulfilled</Badge> : <Badge variant="outline">Active</Badge>}
      <span className="text-sm text-muted-foreground">{order.department.name} · generation {order.generationCode ?? "–"} · raised {formatDate(order.createdAt) ?? "on an unrecorded date"}{order.createdBy ? ` by ${order.createdBy}` : ""}</span></div>
    <KeyFacts>
      <KeyFact label="Department" value={order.department.name} />
      <KeyFact label="Products" value={order.products} />
      <KeyFact label="Customers" value={order.customers} />
      <KeyFact label="Ordered" value={`${order.ordered.toLocaleString()} packs`} />
      <KeyFact label="Still to make" value={`${order.remaining.toLocaleString()} packs`} />
    </KeyFacts>
    <ProductLines lines={order.lines} estimates={estimates} linkOrders={view === "crm"} />
    {view === "warehouse" ? <CustomerFulfilment order={order} /> : null}
    {printing ? <DepartmentOrderPrint order={order} view={view} onClose={() => setPrinting(false)} /> : null}
  </article>;
}

/** One department order: its products and the customers behind each; the warehouse also fulfils customer by customer. */
export function DepartmentOrderDetailPage({ view }: { view: DepartmentOrderView }) {
  const { id = "" } = useParams();
  const settings = departmentOrderViews[view];
  const query = useGetApiV1DepartmentProductionOrdersByIdQuery({ ...settings.audit, id }, { skip: !id });
  const order = useMemo(() => { const parsed = departmentOrderSchema.safeParse(query.data ?? null); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading production order" groups={3} />;
  if (!order) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center">
    <h1 className="text-lg font-semibold">Production order unavailable</h1><p className="text-sm text-muted-foreground">{query.error ? apiErrorMessage(query.error) : "The server returned a production order the app could not read."}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button><Button asChild size="sm"><Link to={settings.list}>Production orders</Link></Button></div></div>;
  return <Detail order={order} view={view} />;
}
