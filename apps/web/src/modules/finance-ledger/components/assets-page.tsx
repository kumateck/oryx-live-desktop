import { useMemo } from "react";
import { History, Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownButton } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { useAssetsQuery } from "../api/ledger-api";
import { newAssetAccess, takeOnAssetAccess } from "../lib/access";
import { assetPath, assetRowSchema, assetStatus, assetStatusNumber, assetStatuses, type AssetRow } from "../lib/assets";
import { dateText, dayInBooks, ledgerAudit, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { addressDay, statementAmount } from "../lib/statements";
import { AssetRequests } from "./asset-requests";
import { DayChoice } from "./day-choice";
import { LedgerFrame } from "./ledger-frame";
import { AssetStatusBadge } from "./request-badges";
import { ViewButtons } from "./view-buttons";

const column = dataTableColumns<AssetRow>();
const views = [{ view: "register", label: "Register" }, { view: "requests", label: "Requests" }] as const;

function RegisterTable({ company, asOf, status }: { company: LedgerCompany; asOf: string; status: string | null }) {
  const navigate = useNavigate(); const search = usePageSearch("assets"); const chosen = assetStatusNumber(status);
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${asOf}|${status ?? ""}|${search}` });
  const query = useAssetsQuery({ ...ledgerAudit.assets, companyId: company.id, asOf, ...(chosen === undefined ? {} : { status: chosen }), ...(search ? { searchQuery: search } : {}), page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? assetRowSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    return column.columns([
      column.accessor("number", { header: "Asset", size: 230, cell: ({ row: { original: asset } }) => <div className="whitespace-normal break-words"><Link className="underline" to={assetPath(asset.id, company.id)}>{asset.number}</Link> {asset.name}{asset.parent ? <div className="text-xs text-muted-foreground">Part of {asset.parent}</div> : null}</div> }),
      column.accessor("class", { header: "Class", size: 130, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.class}</div> }),
      column.accessor("location", { header: "Place", size: 120, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.location ?? "–"}</div> }),
      column.accessor("cost", { header: () => right("Cost"), size: 115, cell: ({ row }) => right(statementAmount(row.original.cost, null)) }),
      column.accessor("depreciation", { header: () => right("Depreciation"), size: 115, cell: ({ row }) => right(statementAmount(row.original.depreciation, null)) }),
      column.accessor("value", { header: () => right("Value"), size: 115, cell: ({ row }) => right(statementAmount(row.original.value, null)) }),
      column.accessor("status", { header: "Status", size: 130, cell: ({ row: { original: asset } }) => <div><AssetStatusBadge status={asset.status} />{asset.waiting && asset.status !== assetStatus.waiting ? <div className="text-xs text-muted-foreground">A request waits</div> : null}</div> }),
    ]);
  }, [company.id]);
  return <ServerDataTable label="Assets" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The assets could not be read." : null}
    onRowOpen={(row) => void navigate(assetPath(row.id, company.id))} emptyTitle={search || status ? "No asset matches" : "No assets yet"} />;
}

function Assets({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams();
  const view = views.find((item) => item.view === params.get("view"))?.view ?? "register";
  const asOf = addressDay(params.get("asOf")) ?? dateText(dayInBooks(company)); const status = params.get("status");
  const change = (next: { view?: string; asOf?: string; status?: string | null }) => setParams((current) => {
    const made = new URLSearchParams(current); made.set("company", company.id);
    for (const [name, value] of Object.entries(next)) { if (value) made.set(name, value); else made.delete(name); }
    return made;
  }, { replace: true });
  return <>
    <div className="flex flex-wrap items-end justify-between gap-3"><ViewButtons label="Show" views={views} current={view} onChoose={(next) => change({ view: next })} />
      {view === "register" ? <div className="flex flex-wrap items-end gap-3"><div className="w-44 space-y-1 text-sm"><span aria-hidden="true">Status</span><Select value={status ?? "all"} onValueChange={(next) => change({ status: next === "all" ? null : next })}><SelectTrigger aria-label="Status" className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="all">All in the register</SelectItem>{assetStatuses.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select></div>
        <DayChoice id="assets-as-of" label="Amounts at the end of" value={asOf} company={company} onChange={(day) => change({ asOf: day })} /></div> : null}</div>
    {view === "register" ? <RegisterTable company={company} asOf={asOf} status={assetStatuses.some((item) => item.value === status) ? status : null} /> : <AssetRequests company={company} />}
  </>;
}

/** The assets of a company and what they are worth on any day, from the same posted entries as the balance sheet. */
export function AssetsPage() {
  return <LedgerFrame title="Assets" description="Buildings, machines, software and leased things: what they cost, what was depreciated and what they are worth in the books." keepView
    action={(company) => <DropdownButton label="New asset" icon={Plus} variant="default" items={[
      { id: "buy", label: "Bought or being built", icon: Plus, require: newAssetAccess, to: ledgerPath("assets/new", company.id) },
      { id: "take-on", label: "From before ORYX", icon: History, require: takeOnAssetAccess, to: ledgerPath("assets/take-on", company.id) }]} />}>
    {(company) => <Assets key={company.id} company={company} />}
  </LedgerFrame>;
}
