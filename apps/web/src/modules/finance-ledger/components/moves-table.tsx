import { useMemo } from "react";
import { Link } from "react-router";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useFinanceProjectHistoryQuery, usePettyCashHistoryQuery, usePrepaidCostHistoryQuery } from "../api/ledger-api";
import { entriesAccess } from "../lib/access";
import { expenseMoveSchema, type ExpenseMove } from "../lib/expenses";
import { entryPath, ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";

export type MoveSource = "box" | "prepaid" | "project";
const column = dataTableColumns<ExpenseMove>();
const fresh = { refetchOnMountOrArgChange: true } as const;

/** What happened to one box, prepaid cost or project, newest first, each with the entry that recorded it. */
export function MovesTable({ company, source, id }: { company: LedgerCompany; source: MoveSource; id: string }) {
  const { allows } = useAccess(); const linked = allows(entriesAccess); const symbol = company.ledgerCurrency.symbol;
  const table = useServerTable({ pageSize: 20, resetKey: `${source}|${id}` }); const ask = { companyId: company.id, id, page: table.page, pageSize: table.pageSize };
  const box = usePettyCashHistoryQuery({ ...ledgerAudit.pettyCash, ...ask }, { ...fresh, skip: source !== "box" });
  const prepaid = usePrepaidCostHistoryQuery({ ...ledgerAudit.prepaid, ...ask }, { ...fresh, skip: source !== "prepaid" });
  const project = useFinanceProjectHistoryQuery({ ...ledgerAudit.projects, ...ask }, { ...fresh, skip: source !== "project" });
  const query = { box, prepaid, project }[source];
  const parsed = useMemo(() => query.currentData ? expenseMoveSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    return column.columns([
      column.accessor("date", { header: "Date", size: 105, cell: ({ row }) => ledgerDate(row.original.date) }),
      column.accessor("entryNumber", { header: "Entry", size: 90, cell: ({ row }) => linked ? <Link className="underline" to={entryPath(row.original.entryId, company.id)}>Entry {row.original.entryNumber}</Link> : `Entry ${row.original.entryNumber}` }),
      column.accessor((row) => row.description ?? "", { id: "what", header: "What happened", size: 260, cell: ({ row: { original: move } }) => <div className="whitespace-normal break-words"><div>{move.description}</div>{move.category || move.account ? <div className="text-xs text-muted-foreground">{[move.category, move.account].filter(Boolean).join(" · ")}</div> : null}</div> }),
      ...(source === "box" ? [column.accessor("currencyAmount", { header: () => right("In the box"), size: 140, cell: ({ row }) => right(statementAmount(row.original.currencyAmount, row.original.currency)) })] : []),
      column.accessor("amount", { header: () => right("In the books"), size: 140, cell: ({ row }) => right(statementAmount(row.original.amount, symbol)) }),
    ]);
  }, [company.id, linked, source, symbol]);
  return <ServerDataTable label="History" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
    onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The history could not be read." : null} emptyTitle="Nothing is in the books yet" />;
}
