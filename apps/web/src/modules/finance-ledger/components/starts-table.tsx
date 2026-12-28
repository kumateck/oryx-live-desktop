import { useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { ServerDataTable, dataTableColumns, pageMeta, type useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { ledgerDate, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { traceStartSchema, type TraceStart } from "../lib/trace";

const column = dataTableColumns<TraceStart>();
interface StartsQuery { currentData?: { data?: object[] | null; pageIndex?: number; totalRecordCount?: number } | undefined; error?: Parameters<typeof apiErrorMessage>[0]; isLoading: boolean; isFetching: boolean; refetch: () => object }

/** The invoices or batches a person can choose from, each leading to its own page. */
export function StartsTable({ label, sales, company, query, table, path, empty }: { label: string; sales: boolean; company: LedgerCompany; query: StartsQuery; table: ReturnType<typeof useServerTable>; path: (id: string, company: string) => string; empty: string }) {
  const navigate = useNavigate(); const symbol = company.ledgerCurrency.symbol;
  const parsed = useMemo(() => query.currentData ? traceStartSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("number", { header: sales ? "Invoice" : "Batch", size: 220, cell: ({ row }) => <Link className="break-words whitespace-normal underline" to={path(row.original.id, company.id)}>{row.original.number}</Link> }),
    column.accessor((row) => row.name ?? "", { id: "name", header: sales ? "Customer" : "Item", size: 340, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.name ?? "Not named"}</div> }),
    ...(sales ? [
      column.accessor((row) => row.date ?? "", { id: "date", header: "Date", size: 120, cell: ({ row }) => row.original.date ? ledgerDate(row.original.date) : "–" }),
      column.accessor((row) => row.amount ?? 0, { id: "amount", header: () => <div className="text-right">Amount</div>, size: 160, cell: ({ row }) => <div className="text-right tabular-nums">{statementAmount(row.original.amount, symbol)}</div> })] : []),
  ]), [company.id, path, sales, symbol]);
  return <ServerDataTable label={label} columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The list could not be read." : null}
    onRowOpen={(row) => void navigate(path(row.id, company.id))} emptyTitle={empty} />;
}
