import { useMemo } from "react";
import { Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { formatMoney } from "@/shared/procurement/price";
import { usePageSearch } from "@/shared/search/page-search";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { useCreditNotesQuery } from "../api/credit-note-api";
import { costingAudit } from "../lib/costing";
import { creditNoteKeys, creditNotePath, creditNoteStatus, creditNoteStatusLabel, creditNoteSummarySchema, newCreditNotePath, statusViews, type CreditNoteSummary } from "../lib/credit-notes";
import { CostingTabs } from "./costing-tabs";

const column = dataTableColumns<CreditNoteSummary>();
const columns = column.columns([
  column.accessor((row) => row.number ?? "", { id: "number", header: "Credit note", size: 105, cell: ({ row }) => row.original.number ?? (row.original.status === creditNoteStatus.awaitingApproval ? "No number yet" : "–") }),
  column.accessor((row) => row.customerName ?? "", { id: "customer", header: "Customer", size: 175 }),
  column.accessor((row) => row.waybillNumbers ?? "", { id: "waybill", header: "Return waybill", size: 120 }),
  column.accessor("totalQuantity", { header: "Quantity", size: 85, cell: ({ row }) => formatQuantityNumber(row.original.totalQuantity, "entered") }),
  column.accessor("totalAmount", { header: "Amount", size: 110, cell: ({ row }) => formatMoney(row.original.totalAmount, row.original.currency) }),
  column.accessor("createdAt", { header: "Prepared", size: 105, cell: ({ row }) => formatDate(row.original.createdAt) }),
  column.accessor("status", { header: "Status", size: 140, cell: ({ row }) => <CreditNoteStatusBadge status={row.original.status} /> }),
]);

export function CreditNoteStatusBadge({ status }: { status: number }) {
  return <Badge variant={status === creditNoteStatus.approved ? "default" : status === creditNoteStatus.rejected ? "destructive" : status === creditNoteStatus.cancelled ? "outline" : "secondary"}>{creditNoteStatusLabel(status)}</Badge>;
}

/** Credit notes for goods customers sent back. */
export function CreditNotesPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const current = statusViews.find((item) => item.view === params.get("view")) ?? statusViews[0];
  const search = usePageSearch("credit notes");
  const table = useServerTable({ pageSize: 20, resetKey: `${current.view}|${search}` });
  const query = useCreditNotesQuery({ ...costingAudit, page: table.page, pageSize: table.pageSize, searchQuery: search, ...(current.status === null ? {} : { status: current.status }) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? creditNoteSummarySchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.currentData, table, rows.length);
  return <section className="page-fill">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-xl font-semibold">Credit notes</h1>
        <p className="text-sm text-muted-foreground">Goods customers sent back, credited at the price they were invoiced.</p></div>
      <PermissionGuard require={creditNoteKeys.create}><Button size="sm" asChild><Link to={newCreditNotePath}><Plus />New credit note</Link></Button></PermissionGuard>
    </header>
    <CostingTabs />
    <div role="group" aria-label="Status" className="flex flex-wrap gap-1">{statusViews.map((item) => <Button key={item.view} size="sm" variant={item === current ? "default" : "outline"} aria-pressed={item === current}
      onClick={() => setParams(item.status === null ? {} : { view: item.view }, { replace: true })}>{item.label}</Button>)}</div>
    <ServerDataTable label="Credit notes" columns={columns} rows={rows} getRowId={(row) => row.id}
      page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(creditNotePath(row.id))}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The credit notes could not be read." : null}
      emptyTitle="No credit notes" />
  </section>;
}
