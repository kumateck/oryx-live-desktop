import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { usePageSearch } from "@/shared/search/page-search";
import { useLateRebatesQuery, useRebateProofQuery, useRebatesQuery } from "../api/ledger-api";
import { dateText, decision, ledgerAudit, ledgerDate, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { agreementStatus, lateKind, lateRebateSchema, proofAdds, rebateDay, rebatePath, rebateProofSchema, rebateRowSchema, rebateViews, type LateRebate, type RebateRow, type RebateView } from "../lib/rebates";
import { LedgerFrame, ProblemNote, StatusBadge } from "./ledger-frame";
import { RebateDialog } from "./rebate-dialog";

const column = dataTableColumns<RebateRow>();
const lateColumn = dataTableColumns<LateRebate>();
const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
const named = (first: string, second: string) => <div className="whitespace-normal break-words"><div className="font-medium">{first}</div><div className="text-xs text-muted-foreground">{second}</div></div>;
interface TableProps { company: LedgerCompany; asOf: string }

const columns = column.columns([
  column.accessor("name", { header: "Agreement", size: 220, cell: ({ row: { original: row } }) => named(row.name, [row.supplier, row.reference].filter(Boolean).join(" · ")) }),
  column.accessor("startDate", { header: "Period", size: 115, cell: ({ row: { original: row } }) => <div className="whitespace-normal">{ledgerDate(row.startDate)} to {ledgerDate(row.lastDay)}</div> }),
  column.accessor("status", { header: "Status", size: 150, cell: ({ row: { original: row } }) => <div><StatusBadge status={row.status} label={agreementStatus(row)} />{row.changeWaiting ? <div className="text-xs whitespace-normal text-muted-foreground">A change waits for approval</div> : null}</div> }),
  column.accessor("earned", { header: () => right("Earned"), size: 120, cell: ({ row: { original: row } }) => right(row.status === decision.approved ? formatMoney(row.earned, row.currency.symbol) : "–") }),
  column.accessor("recorded", { header: () => right("To claim"), size: 120, cell: ({ row: { original: row } }) => right(row.status === decision.approved ? formatMoney(row.recorded, row.currency.symbol) : "–") }),
  column.accessor("claimed", { header: () => right("Claims open"), size: 120, cell: ({ row: { original: row } }) => right(row.status === decision.approved ? formatMoney(row.claimed, row.currency.symbol) : "–") }),
]);
const lateColumns = lateColumn.columns([
  lateColumn.accessor("agreement", { header: "Agreement", size: 260, cell: ({ row: { original: row } }) => named(row.agreement, row.supplier) }),
  lateColumn.accessor("kind", { header: "What is late", size: 220, cell: ({ row: { original: row } }) => <div className="whitespace-normal break-words">{row.kind === lateKind.notClaimed ? "Earned, but not claimed" : `${row.document ?? "A claim"} is not credited`}</div> }),
  lateColumn.accessor("dueDate", { header: "Due", size: 110, cell: ({ row }) => ledgerDate(row.original.dueDate) }),
  lateColumn.accessor("daysLate", { header: () => right("Days late"), size: 100, cell: ({ row }) => right(String(row.original.daysLate)) }),
  lateColumn.accessor("amount", { header: () => right("Amount"), size: 130, cell: ({ row: { original: row } }) => right(formatMoney(row.amount, row.currency.symbol)) }),
]);

function AgreementsTable({ company, asOf, view }: TableProps & { view: RebateView }) {
  const navigate = useNavigate(); const search = usePageSearch("rebate agreements");
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${view.view}|${asOf}|${search}` });
  const query = useRebatesQuery({ ...ledgerAudit.rebates, companyId: company.id, asOf, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(view.status === null ? {} : { status: view.status }) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? rebateRowSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  return <ServerDataTable label="Rebate agreements" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(rebatePath(row.id, company.id, { asOf }))}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The agreements could not be read." : null} emptyTitle={search ? "No agreement matches" : "No rebate agreements here"} />;
}

function LateTable({ company, asOf }: TableProps) {
  const navigate = useNavigate(); const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${asOf}` });
  const query = useLateRebatesQuery({ ...ledgerAudit.rebates, companyId: company.id, asOf, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? lateRebateSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  return <ServerDataTable label="Late rebates" columns={lateColumns} rows={rows} getRowId={(row) => `${row.agreementId}:${row.document ?? ""}`} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(rebatePath(row.agreementId, company.id, { asOf }))}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The late rebates could not be read." : null} emptyTitle="Nothing is late on this day" />;
}

/** The agreements beside the two accounts they must equal, on the same day. */
function Proof({ company, asOf }: TableProps) {
  const query = useRebateProofQuery({ ...ledgerAudit.rebates, companyId: company.id, asOf }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? rebateProofSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The comparison with the ledger could not be read."} onRetry={() => void query.refetch()} />;
  if (!parsed?.success) return <p role="status" className="text-sm text-muted-foreground">Comparing with the ledger…</p>;
  const { agrees, recorded, claims, currency: { symbol } } = parsed.data; const money = (amount: number) => formatMoney(amount, symbol); const byHand = recorded.withoutAgreement !== 0 || claims.withoutAgreement !== 0;
  if (!agrees) return <p role="alert" className="text-sm text-destructive">Does not agree with the ledger. To claim: the agreements say {money(proofAdds(recorded))}, the account {money(recorded.ledger)}. Claims: the agreements say {money(proofAdds(claims))}, the account {money(claims.ledger)}.</p>;
  return <p role="status" className="text-sm text-muted-foreground">Agrees with the ledger: {money(recorded.ledger)} to claim and {money(claims.ledger)} claimed.{byHand ? ` Entries by hand, for no agreement: ${money(recorded.withoutAgreement)} and ${money(claims.withoutAgreement)}.` : ""}</p>;
}

function Rebates({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams();
  const view = rebateViews.find((item) => item.view === params.get("view")) ?? rebateViews[0]; const asOf = rebateDay(params, company);
  const go = (next: { view?: string; asOf?: string }) => setParams({ company: company.id, view: view.view, asOf, ...next }, { replace: true });
  return <>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div role="group" aria-label="Show" className="flex flex-wrap gap-1">{rebateViews.map((item) => <Button key={item.view} size="sm" variant={item === view ? "default" : "outline"} aria-pressed={item === view} onClick={() => go({ view: item.view })}>{item.label}</Button>)}</div>
      <div className="flex items-center gap-2 text-sm"><span aria-hidden="true">At the end of</span><div className="w-44"><DatePicker id="rebates-as-of" label="At the end of" value={localDay(asOf)} minDate={localDay(company.firstDate)} maxDate={localDay(company.lastDate)} onChange={(day) => { if (day) go({ asOf: dateText(day) }); }} /></div></div>
    </div>
    <Proof company={company} asOf={asOf} />
    {view.view === "late" ? <LateTable company={company} asOf={asOf} /> : <AgreementsTable company={company} asOf={asOf} view={view} />}
  </>;
}

/** What suppliers promised to give back, what purchases have earned of it, and what is still to come. */
export function RebatesPage() {
  const navigate = useNavigate(); const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Supplier rebates" description="What suppliers give back when enough is bought. A rebate lowers the cost of the goods it was earned on; it is not income." keepView
    action={() => <PermissionGuard require={ledgerKeys.createRebate}><Button size="sm" onClick={() => setAdding(true)}><Plus />New agreement</Button></PermissionGuard>}>
    {(company) => <><Rebates key={company.id} company={company} />
      {adding ? <RebateDialog company={company} onClose={() => setAdding(false)} onSaved={(id) => { setAdding(false); void navigate(rebatePath(id, company.id)); }} /> : null}</>}
  </LedgerFrame>;
}
