import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { searchParam, withSearchTerm } from "@/shared/search/search-term";
import { useBatchProfitRowsQuery } from "../api/ledger-api";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { amountOf } from "../lib/stock";
import { marginText, profitParams, profitRowSchema, profitViews, readProfitChoice, type ProfitChoice, type ProfitRow } from "../lib/trace";
import { LedgerFrame } from "./ledger-frame";
import { ProfitSummary } from "./profit-summary";
import { StatementDay } from "./statement-dates";
import { TraceLink } from "./trace-tables";

const column = dataTableColumns<ProfitRow>();

function Rows({ company, choice }: { company: LedgerCompany; choice: ProfitChoice }) {
  const byBatch = choice.view === "batch"; const search = usePageSearch(byBatch ? "batches or products" : "products");
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${choice.from}|${choice.to}|${choice.view}|${search}` });
  const query = useBatchProfitRowsQuery({ ...ledgerAudit.trace, companyId: company.id, from: choice.from, to: choice.to, by: byBatch ? 0 : 1, ...(search ? { searchQuery: search } : {}), page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? profitRowSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    // Together at most 880 wide, so that the last column shows at 1280. The page says which currency it is.
    const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    const money = (key: "sales" | "cost" | "profit" | "lost", header: string) => column.accessor(key, { header: () => right(header), size: 114, cell: ({ row }) => right(statementAmount(row.original[key], null)) });
    return column.columns([
      ...(byBatch ? [column.accessor((row) => row.batch ?? "", { id: "batch", header: "Batch", size: 110, cell: ({ row: { original: row } }) => <div className="whitespace-normal break-words">{row.batchId ? <TraceLink id={row.batchId} label={row.batch ?? "No number"} company={company} /> : row.batch}</div> })] : []),
      column.accessor("item", { header: "Product", size: byBatch ? 145 : 255, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.item}</div> }),
      column.accessor("quantity", { header: () => right("Sold"), size: 95, cell: ({ row: { original: row } }) => right(row.quantity ? amountOf(row.quantity, row.unit) : "–") }),
      money("sales", "Sales"), money("cost", "Actual cost"), money("profit", "Profit"),
      column.accessor((row) => row.margin ?? 0, { id: "margin", header: () => right("Of sales"), size: 75, cell: ({ row }) => right(marginText(row.original.margin)) }), money("lost", "Lost"),
    ]);
  }, [byBatch, company]);
  return <ServerDataTable label="Profit" columns={columns} rows={rows} getRowId={(row) => row.batchId ?? `${row.item}:${row.unit}`} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The list could not be read." : null}
    emptyTitle={search ? "Nothing sold in these days has this name" : "Nothing was sold or lost in these days"} />;
}

function Profits({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const choice = useMemo(() => readProfitChoice(params, company), [params, company]);
  const change = useCallback((next: Partial<ProfitChoice>) => setParams((current) => withSearchTerm(profitParams({ ...choice, ...next }, company.id), current.get(searchParam) ?? ""), { replace: true }), [choice, company.id, setParams]);
  return <>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div role="group" aria-label="Show profit" className="flex flex-wrap gap-1">{profitViews.map((item) => <Button key={item.view} size="sm" variant={item.view === choice.view ? "default" : "outline"} aria-pressed={item.view === choice.view} onClick={() => change({ view: item.view })}>{item.label}</Button>)}</div>
      <div className="flex flex-wrap items-end gap-3"><StatementDay id="profit-from" label="From" value={choice.from} first={company.firstDate} last={choice.to} onChange={(from) => change({ from })} /><StatementDay id="profit-to" label="To" value={choice.to} first={choice.from} last={company.lastDate} onChange={(to) => change({ to })} /></div>
    </div>
    <ProfitSummary company={company} choice={choice} />
    <Rows key={choice.view} company={company} choice={choice} />
  </>;
}

/** Sales less what the sold goods really cost, for each batch or product. */
export function BatchProfitPage() {
  return <LedgerFrame title="Batch profit" description="Sales less the actual cost of the goods sold. A bill that comes later lowers the profit in the days it is dated." keepView>{(company) => <Profits key={company.id} company={company} />}</LedgerFrame>;
}
