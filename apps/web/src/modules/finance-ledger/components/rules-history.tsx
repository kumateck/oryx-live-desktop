import { useMemo } from "react";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useExpenseSettingsHistoryQuery } from "../api/ledger-api";
import { useCashBoxes, useExpenseTypes } from "../hooks/use-expense-choices";
import { useAccess } from "@/shared/auth/use-access";
import { rulesChangeSchema, type RulesChange } from "../lib/expense-rules";
import { ledgerAudit, ledgerDate, ledgerKeys, rateStatusLabel, type LedgerCompany } from "../lib/ledger";
import { StatusBadge } from "./ledger-frame";
import { ChangeList } from "./rules-change";

const column = dataTableColumns<RulesChange>();

/** Every change of the rules, newest first: who asked, who decided, and the old and new values. */
export function RulesHistory({ company }: { company: LedgerCompany }) {
  const { has } = useAccess(); const { types } = useExpenseTypes(company); const { boxes } = useCashBoxes(company, !has(ledgerKeys.viewPettyCash)); const table = useServerTable({ pageSize: 20, resetKey: company.id });
  const query = useExpenseSettingsHistoryQuery({ ...ledgerAudit.expenseSetup, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? rulesChangeSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("createdAt", { header: "Asked for", size: 170, cell: ({ row: { original: item } }) => <div className="whitespace-normal break-words"><div>{ledgerDate(item.createdAt)}, {item.createdBy}</div>{item.reason ? <div className="text-xs text-muted-foreground">{item.reason}</div> : null}</div> }),
    column.accessor("fromDate", { header: "Counts from", size: 105, cell: ({ row }) => ledgerDate(row.original.fromDate) }),
    column.display({ id: "changes", header: "What changed", size: 390, cell: ({ row }) => <ChangeList company={company} change={row.original} types={types} boxes={boxes} /> }),
    column.accessor("status", { header: "Decision", size: 220, cell: ({ row: { original: item } }) => <div className="whitespace-normal break-words"><StatusBadge status={item.status} label={rateStatusLabel(item.status)} />{item.decidedBy ? <div className="text-xs text-muted-foreground">{item.decidedBy}{item.decidedAt ? `, ${ledgerDate(item.decidedAt)}` : ""}{item.decisionReason ? `: ${item.decisionReason}` : ""}</div> : null}</div> }),
  ]), [company, types, boxes]);
  return <ServerDataTable label="Changes of the rules" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
    onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The changes could not be read." : null} emptyTitle="The rules were never changed" />;
}
