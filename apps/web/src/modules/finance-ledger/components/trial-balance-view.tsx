import { useMemo } from "react";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { useLedgerTrialBalanceQuery } from "../api/ledger-api";
import { ledgerAudit, trialBalanceSchema, typeLabel, type LedgerCompany, type TrialBalanceLine } from "../lib/ledger";
import type { StatementChoice } from "../lib/statements";
import { AccountLink } from "./statement-table";

const column = dataTableColumns<TrialBalanceLine>();

/** The closing balance of every account on one day, on the side it falls. */
export function TrialBalanceView({ company, choice }: { company: LedgerCompany; choice: StatementChoice }) {
  const query = useLedgerTrialBalanceQuery({ ...ledgerAudit.statements, companyId: company.id, asOf: choice.to }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? trialBalanceSchema.safeParse(query.currentData) : null, [query.currentData]);
  const balance = parsed?.success ? parsed.data : null;
  const symbol = company.ledgerCurrency.symbol;
  const columns = useMemo(() => {
    const money = (amount: number) => <div className="text-right tabular-nums">{amount ? formatMoney(amount, symbol) : ""}</div>;
    return column.columns([
      column.accessor("number", { header: "Number", size: 100 }), column.accessor("name", { header: "Account", size: 280, cell: ({ row }) => <AccountLink id={row.original.accountId} name={row.original.name} choice={choice} company={company} /> }),
      column.accessor((row) => typeLabel(row.type), { id: "type", header: "Type", size: 110 }),
      column.accessor("debit", { header: "Debit", size: 150, cell: ({ row }) => money(row.original.debit) }), column.accessor("credit", { header: "Credit", size: 150, cell: ({ row }) => money(row.original.credit) }),
    ]);
  }, [choice, company, symbol]);
  return <>{balance ? <p role="status" className="text-sm font-medium">Total debit {formatMoney(balance.totalDebit, symbol)} · Total credit {formatMoney(balance.totalCredit, symbol)}</p> : null}
    <ClientDataTable label="Trial balance" columns={columns} rows={balance?.lines ?? []} getRowId={(row) => row.accountId} initialPageSize={50} loading={query.isLoading || (query.isFetching && !query.currentData)} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The trial balance could not be read." : null} emptyTitle="Nothing posted up to this day" /></>;
}
