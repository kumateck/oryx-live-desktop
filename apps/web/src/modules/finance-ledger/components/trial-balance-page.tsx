import { useMemo, useState } from "react";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { useLedgerTrialBalanceQuery } from "../api/ledger-api";
import { dateText, dayInBooks, ledgerAudit, localDay, trialBalanceSchema, typeLabel, type LedgerCompany, type TrialBalanceLine } from "../lib/ledger";
import { LedgerFrame } from "./ledger-frame";

const column = dataTableColumns<TrialBalanceLine>();

function TrialBalance({ company }: { company: LedgerCompany }) {
  const [day, setDay] = useState(() => dayInBooks(company));
  const query = useLedgerTrialBalanceQuery({ ...ledgerAudit.statements, companyId: company.id, asOf: dateText(day) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? trialBalanceSchema.safeParse(query.currentData) : null, [query.currentData]);
  const balance = parsed?.success ? parsed.data : null;
  const symbol = company.ledgerCurrency.symbol;
  const columns = useMemo(() => {
    const money = (amount: number) => <div className="text-right tabular-nums">{amount ? formatMoney(amount, symbol) : ""}</div>;
    return column.columns([
      column.accessor("number", { header: "Number", size: 100 }), column.accessor("name", { header: "Account", size: 280 }), column.accessor((row) => typeLabel(row.type), { id: "type", header: "Type", size: 110 }),
      column.accessor("debit", { header: "Debit", size: 150, cell: ({ row }) => money(row.original.debit) }), column.accessor("credit", { header: "Credit", size: 150, cell: ({ row }) => money(row.original.credit) }),
    ]);
  }, [symbol]);
  return <><div className="flex flex-wrap items-end justify-between gap-3">
    <label className="w-56 space-y-1 text-sm"><span>Balances at the end of</span><DatePicker id="trial-balance-day" label="Balances at the end of" value={day} onChange={(value) => { if (value) setDay(value); }} minDate={localDay(company.firstDate)} maxDate={localDay(company.lastDate)} /></label>
    {balance ? <p role="status" className="text-sm font-medium">Total debit {formatMoney(balance.totalDebit, symbol)} · Total credit {formatMoney(balance.totalCredit, symbol)}</p> : null}</div>
    <ClientDataTable label="Trial balance" columns={columns} rows={balance?.lines ?? []} getRowId={(row) => row.accountId} initialPageSize={50} loading={query.isLoading || (query.isFetching && !query.currentData)} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The trial balance could not be read." : null} emptyTitle="Nothing posted up to this day" /></>;
}

export function TrialBalancePage() {
  return <LedgerFrame title="Trial balance" description="The balance of every account from posted entries only.">{(company) => <TrialBalance key={company.id} company={company} />}</LedgerFrame>;
}
