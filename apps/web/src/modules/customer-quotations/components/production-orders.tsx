import { useMemo } from "react";
import { Link } from "react-router";
import { useGetApiV1DepartmentQuery } from "@/shared/api/generated/identity";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useCompanyProductionOrdersQuery, useMyDepartmentProductionOrdersQuery } from "../api/quotation-api";
import { quotationPath, quotationStatuses } from "../lib/quotations";
import { productionRowsSchema, suggestedBatches, type ProductionRow } from "../schemas/production-schema";
import { QuotationStatusBadge } from "./quotation-status";

const audit = { module: "CRM", subModule: "Production Orders" } as const;
const planningAudit = { module: "Production", subModule: "Production Orders" } as const;
const allDepartments = "all";
const column = dataTableColumns<ProductionRow>();

/** Who asked for the product, largest first, with a bar for each request's share of the demand. */
function Requests({ row }: { row: ProductionRow }) {
  const total = row.customers.reduce((sum, request) => sum + request.packs, 0);
  const requests = [...row.customers].sort((a, b) => b.packs - a.packs);
  return <ul className="max-w-md space-y-2">{requests.map((request) => <li key={`${request.quotationId}-${request.productionOrderCode ?? ""}`}>
    <div className="flex items-baseline justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5"><span className="break-words">{request.customerName ?? "Customer"}</span>
        {request.quotationId ? <Link className="whitespace-nowrap text-xs text-muted-foreground underline decoration-muted-foreground/50 underline-offset-2 hover:text-foreground hover:decoration-foreground" to={quotationPath(request.quotationId)}>{request.quotationCode ?? "Quotation"}</Link> : null}
        {request.status === quotationStatuses.hold ? <QuotationStatusBadge status={request.status} /> : null}</div>
      <span className="shrink-0 tabular-nums">{request.packs.toLocaleString()}</span>
    </div>
    <div aria-hidden="true" className="mt-1 h-1 overflow-hidden rounded-full bg-foreground/10"><div data-share className="h-full rounded-full bg-primary" style={{ width: `${total > 0 ? (request.packs / total) * 100 : 0}%` }} /></div>
  </li>)}</ul>;
}

function useColumns(withDepartment: boolean) {
  return useMemo(() => column.columns([
    column.accessor((row) => row.productName ?? "", { id: "product", header: "Product", size: 162, cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.productName ?? "–"}</div>
      <div className="text-xs text-muted-foreground">{[row.original.productCode, row.original.packingStyle].filter(Boolean).join(" · ") || "No packing style"}</div></div> }),
    ...(withDepartment ? [column.accessor((row) => row.departmentName ?? "", { id: "department", header: "Department", size: 120 })] : []),
    column.display({ id: "customers", header: "Customers", size: 284, cell: ({ row }) => <Requests row={row.original} /> }),
    column.accessor("totalRequestedPacks", { header: "Demand", size: 100, cell: ({ row }) => <span className="font-medium tabular-nums">{row.original.totalRequestedPacks.toLocaleString()} packs</span> }),
    column.accessor((row) => row.standardYieldPerBatch ?? -1, { id: "yield", header: "Std Yield / Batch", size: 100, cell: ({ row }) => row.original.standardYieldPerBatch === null ? "–" : `${row.original.standardYieldPerBatch.toLocaleString()} packs` }),
    column.display({ id: "batches", header: "Suggested Batches", size: 92, cell: ({ row }) => <span className={row.original.problem ? "text-sm text-destructive" : "font-medium"}>{suggestedBatches(row.original)}</span> }),
  ]), [withDepartment]);
}

function ProductTable({ rows, loading, error, onRetry, withDepartment }: { rows: ProductionRow[]; loading: boolean; error: string | null; onRetry: () => void; withDepartment: boolean }) {
  const columns = useColumns(withDepartment);
  return <ClientDataTable label="Production orders by product" columns={columns} rows={rows} getRowId={(row) => `${row.productId}-${row.productPackingId ?? ""}-${row.departmentId}`}
    loading={loading} error={error} onRetry={onRetry} emptyTitle="No open customer demand" emptyDescription="Submitted quotations put their products here until packing lists cover them." />;
}

function read(data: unknown) { const parsed = productionRowsSchema.safeParse(data ?? []); return parsed.success ? { rows: parsed.data, bad: false } : { rows: [], bad: true }; }

/** CRM → Production Orders: the whole company, all departments or one department per tab. */
export function CompanyProductionOrdersPage() {
  const departments = useGetApiV1DepartmentQuery({ ...audit, type: 0, pageSize: 100 });
  const tabs = useMemo((): TabItem<string>[] => [{ id: allDepartments, label: "All departments" },
    ...(departments.data?.data ?? []).flatMap((item) => item.id ? [{ id: item.id, label: item.name ?? "Unnamed department" }] : [])], [departments.data]);
  const [active, select] = useTabParam(tabs, allDepartments, "department");
  const query = useCompanyProductionOrdersQuery({ ...audit, ...(active !== allDepartments ? { departmentId: active } : {}) });
  const { rows, bad } = useMemo(() => read(query.data), [query.data]);
  return <section className="page-fill">
    <div><p className="eyebrow">CRM</p><h1 className="text-xl font-semibold">Production Orders</h1></div>
    <Tabs label="Departments" tabs={tabs} active={active} onSelect={select}>
      <ProductTable rows={rows} loading={query.isLoading || query.isFetching} withDepartment={active === allDepartments} onRetry={() => void query.refetch()}
        error={query.error ? apiErrorMessage(query.error) : bad ? "The server returned production orders the app could not read." : null} />
    </Tabs>
  </section>;
}

/** Production Planning → Production Orders: the signed-in user's department only. */
export function DepartmentProductionOrdersPage() {
  const query = useMyDepartmentProductionOrdersQuery(planningAudit);
  const { rows, bad } = useMemo(() => read(query.data), [query.data]);
  return <section className="page-fill">
    <div><p className="eyebrow">PRODUCTION PLANNING</p><h1 className="text-xl font-semibold">Production Orders</h1></div>
    <ProductTable rows={rows} loading={query.isLoading} withDepartment={false} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : bad ? "The server returned production orders the app could not read." : null} />
  </section>;
}
