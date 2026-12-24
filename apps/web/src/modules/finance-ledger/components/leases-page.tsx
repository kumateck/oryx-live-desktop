import { useMemo } from "react";
import { Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { useLeasesQuery } from "../api/ledger-api";
import { newLeaseAccess } from "../lib/access";
import { numberFrom } from "../lib/assets";
import { exemptionLabel, leasePath, leaseRowSchema, leaseStatus, leaseStatuses, type LeaseRow } from "../lib/leases";
import { ledgerAudit, ledgerDate, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { LeaseRequests } from "./lease-requests";
import { LedgerFrame } from "./ledger-frame";
import { LeaseStatusBadge } from "./request-badges";
import { ViewButtons } from "./view-buttons";

const column = dataTableColumns<LeaseRow>();
const views = [{ view: "leases", label: "Leases" }, { view: "requests", label: "Payments and changes" }] as const;

function LeasesTable({ company, status }: { company: LedgerCompany; status: string | null }) {
  const navigate = useNavigate(); const search = usePageSearch("leases"); const chosen = numberFrom([0, 1, 2, 3], status); const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${status ?? ""}|${search}` });
  const query = useLeasesQuery({ ...ledgerAudit.leases, companyId: company.id, ...(chosen === undefined ? {} : { status: chosen }), ...(search ? { searchQuery: search } : {}), page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? leaseRowSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]); const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    return column.columns([column.accessor("number", { header: "Lease", size: 230, cell: ({ row: { original: lease } }) => <div className="whitespace-normal break-words"><Link className="underline" to={leasePath(lease.id, company.id)}>{lease.number}</Link> {lease.name}<div className="text-xs text-muted-foreground">{lease.lessor}</div></div> }),
      column.accessor("endsOn", { header: "Term", size: 175, cell: ({ row }) => <div className="whitespace-normal">{ledgerDate(row.original.startsOn)} to {ledgerDate(row.original.endsOn)}</div> }), column.accessor("exemption", { header: "In the books", size: 130, cell: ({ row }) => <div className="whitespace-normal">{exemptionLabel(row.original.exemption)}</div> }),
      column.accessor("amount", { header: () => right("Owed"), size: 130, cell: ({ row: { original: lease } }) => right(lease.exemption ? "–" : statementAmount(lease.amount, lease.currency.symbol)) }), column.accessor("value", { header: () => right("Debt in the books"), size: 125, cell: ({ row }) => right(row.original.exemption ? "–" : statementAmount(row.original.value, null)) }), column.accessor("assetValue", { header: () => right("Right to use"), size: 120, cell: ({ row }) => right(row.original.exemption ? "–" : statementAmount(row.original.assetValue, null)) }),
      column.accessor("status", { header: "Status", size: 130, cell: ({ row: { original: lease } }) => <div><LeaseStatusBadge status={lease.status} />{lease.waiting && lease.status !== leaseStatus.waiting ? <div className="text-xs text-muted-foreground">A request waits</div> : null}</div> })]);
  }, [company.id]);
  return <ServerDataTable label="Leases" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The leases could not be read." : null} onRowOpen={(row) => void navigate(leasePath(row.id, company.id))} emptyTitle={search || status ? "No lease matches" : "No leases yet"} />;
}

function Leases({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const view = views.find((item) => item.view === params.get("view"))?.view ?? "leases"; const status = leaseStatuses.find((item) => item.value === params.get("status"))?.value ?? null;
  return <><div className="flex flex-wrap items-end justify-between gap-3"><ViewButtons label="Show" views={views} current={view} onChoose={(next) => setParams({ company: company.id, view: next }, { replace: true })} />
    {view === "leases" ? <div className="w-44 space-y-1 text-sm"><span aria-hidden="true">Status</span><Select value={status ?? "all"} onValueChange={(next) => setParams({ company: company.id, ...(next === "all" ? {} : { status: next }) }, { replace: true })}><SelectTrigger aria-label="Status" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All leases</SelectItem>{leaseStatuses.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select></div> : null}</div>
    {view === "leases" ? <LeasesTable company={company} status={status} /> : <LeaseRequests company={company} />}</>;
}

/** What the company leases, what it still owes for it and what the right to use it is worth. */
export function LeasesPage() {
  return <LedgerFrame title="Leases" description="What the company leases, the debt that is left and what the right to use it is worth in the books today." keepView action={(company) => <PermissionGuard require={newLeaseAccess}><Button size="sm" asChild><Link to={ledgerPath("leases/new", company.id)}><Plus />New lease</Link></Button></PermissionGuard>}>
    {(company) => <Leases key={company.id} company={company} />}
  </LedgerFrame>;
}
