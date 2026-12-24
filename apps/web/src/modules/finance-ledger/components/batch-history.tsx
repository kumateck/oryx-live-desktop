import { useMemo } from "react";
import { Link } from "react-router";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useBatchHistoryQuery } from "../api/ledger-api";
import { entriesAccess } from "../lib/access";
import { factTypeLabel } from "../lib/facts";
import { entryPath, ledgerAudit, ledgerDate, stockMoveSchema, type LedgerCompany, type StockMove } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { partLabel, placeLabel } from "../lib/stock";
import { moveQuantity } from "./entry-batches";

const column = dataTableColumns<StockMove>();

/** Every step of a batch, the newest first, each with the entry that recorded it. */
export function BatchHistory({ company, id }: { company: LedgerCompany; id: string }) {
  const { allows } = useAccess(); const linked = allows(entriesAccess); const symbol = company.ledgerCurrency.symbol;
  const table = useServerTable({ pageSize: 20, resetKey: id });
  const query = useBatchHistoryQuery({ ...ledgerAudit.stock, companyId: company.id, id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? stockMoveSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    return column.columns([
      column.accessor("date", { header: "Date", size: 95, cell: ({ row }) => ledgerDate(row.original.date) }),
      column.accessor((move) => move.reference ?? "", { id: "source", header: "What happened", size: 230, cell: ({ row: { original: move } }) => <div className="whitespace-normal break-words"><div>{move.source === null ? "Reversal" : factTypeLabel(move.source)}</div><div className="text-xs text-muted-foreground">{move.reference}</div></div> }),
      column.accessor((move) => move.entry.number ?? 0, { id: "entry", header: "Entry", size: 85, cell: ({ row: { original: move } }) => linked ? <Link className="underline" to={entryPath(move.entry.id, company.id)}>Entry {move.entry.number}</Link> : `Entry ${String(move.entry.number)}` }),
      column.accessor("place", { header: "Place", size: 210, cell: ({ row: { original: move } }) => <div className="whitespace-normal break-words"><div>{placeLabel(move.place)}</div>{move.part === null ? null : <div className="text-xs text-muted-foreground">{partLabel(move.part)}{move.from ? ` from ${move.from}` : ""}</div>}</div> }),
      column.accessor("quantity", { header: () => right("Quantity"), size: 125, cell: ({ row }) => right(moveQuantity(row.original)) }),
      column.accessor("actualCost", { header: () => right("Actual cost"), size: 125, cell: ({ row }) => right(statementAmount(row.original.actualCost, symbol)) }),
    ]);
  }, [company.id, linked, symbol]);
  return <ServerDataTable label="History" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The history could not be read." : null} emptyTitle="Nothing happened to this batch yet" />;
}
