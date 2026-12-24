import { useMemo } from "react";
import { Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { usePageSearch } from "@/shared/search/page-search";
import { useLedgerEntriesQuery } from "../api/ledger-api";
import { decision, entryPath, entryStatusLabel, entrySummarySchema, ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany, type LedgerEntrySummary } from "../lib/ledger";
import { newEntryAccess } from "../lib/access";
import { LedgerFrame, StatusBadge } from "./ledger-frame";

const column = dataTableColumns<LedgerEntrySummary>();
const views = [{ view: "all", label: "All", status: null }, { view: "waiting", label: "Awaiting approval", status: decision.waiting }, { view: "posted", label: "Posted", status: decision.approved }, { view: "rejected", label: "Rejected", status: decision.rejected }] as const;

function EntriesTable({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const current = views.find((item) => item.view === params.get("view")) ?? views[0];
  const search = usePageSearch("entries");
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${current.view}|${search}` });
  const query = useLedgerEntriesQuery({ ...ledgerAudit.entries, companyId: company.id, page: table.page, pageSize: table.pageSize, searchQuery: search, ...(current.status === null ? {} : { status: current.status }) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? entrySummarySchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : [];
  const meta = pageMeta(query.currentData, table, rows.length);
  const symbol = company.ledgerCurrency.symbol;
  const columns = useMemo(() => column.columns([
    column.accessor((row) => row.number ?? 0, { id: "number", header: "Entry", size: 90, cell: ({ row }) => row.original.number ?? (row.original.status === decision.waiting ? "No number yet" : "–") }),
    column.accessor("date", { header: "Date", size: 105, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor("reason", { header: "What it is for", size: 270 }),
    column.accessor("total", { header: "Amount", size: 120, cell: ({ row }) => formatMoney(row.original.total, symbol) }),
    column.accessor((row) => row.createdBy ?? "", { id: "by", header: "Prepared by", size: 140 }),
    column.accessor("status", { header: "Status", size: 130, cell: ({ row }) => <StatusBadge status={row.original.status} label={entryStatusLabel(row.original.status)} /> }),
  ]), [symbol]);
  return <>
    <div role="group" aria-label="Status" className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.view} size="sm" variant={item === current ? "default" : "outline"} aria-pressed={item === current}
      onClick={() => setParams({ company: company.id, ...(item.status === null ? {} : { view: item.view }) }, { replace: true })}>{item.label}</Button>)}</div>
    <ServerDataTable label="Entries" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(entryPath(row.id, company.id))}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The entries could not be read." : null} emptyTitle="No entries" />
  </>;
}

export function EntriesPage() {
  return <LedgerFrame title="Ledger entries" description="One person prepares an entry and another approves it. A posted entry never changes; a mistake is reversed."
    action={(company) => <PermissionGuard require={newEntryAccess}><Button size="sm" asChild><Link to={ledgerPath("entries/new", company.id)}><Plus />New entry</Link></Button></PermissionGuard>}>
    {(company) => <EntriesTable company={company} />}
  </LedgerFrame>;
}
