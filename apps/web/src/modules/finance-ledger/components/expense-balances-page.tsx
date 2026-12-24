import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useExpenseBalancesQuery } from "../api/ledger-api";
import { balancesSchema, type ExpenseBalances } from "../lib/expenses";
import { dateText, dayInBooks, ledgerAudit, localDay, roleLabel, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { LedgerFrame } from "./ledger-frame";

type Row = ExpenseBalances["rows"][number];
const column = dataTableColumns<Row>();

function Balances({ company }: { company: LedgerCompany }) {
  const [asOf, setAsOf] = useState(() => dateText(dayInBooks(company))); const symbol = company.ledgerCurrency.symbol;
  const query = useExpenseBalancesQuery({ ...ledgerAudit.expenseSetup, companyId: company.id, asOf }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? balancesSchema.safeParse(query.currentData) : null, [query.currentData]);
  const columns = useMemo(() => {
    const money = (name: "records" | "byHand" | "ledger", header: string) => column.accessor(name, { header: () => <div className="text-right">{header}</div>, size: 140, cell: ({ row }) => <div className="text-right tabular-nums">{statementAmount(row.original[name], symbol)}</div> });
    return column.columns([
      column.accessor((row) => roleLabel(row.use), { id: "use", header: "Balance", size: 245, cell: ({ row }) => <div className="whitespace-normal break-words">{roleLabel(row.original.use)}<div className="text-xs text-muted-foreground">{row.original.accounts ?? "No account has this use"}</div></div> }),
      money("records", "In the documents"), money("byHand", "Entered by hand"), money("ledger", "In the ledger"),
      column.accessor("waiting", { header: "Waiting", size: 110, cell: ({ row }) => row.original.waiting ? `${row.original.waiting} not posted` : "None" }),
      column.accessor("agrees", { header: "Result", size: 110, cell: ({ row }) => <Badge variant={row.original.agrees ? "default" : "destructive"}>{row.original.agrees ? "Agrees" : "Differs"}</Badge> }),
    ]);
  }, [symbol]);
  return <>
    <div className="flex flex-wrap items-end justify-between gap-3"><p role="status" className="text-sm">{parsed?.success ? parsed.data.agrees ? "Everything agrees." : "Something differs. Look at the entries made by hand and the facts that wait." : ""}</p>
      <div className="w-44 space-y-1 text-sm"><span aria-hidden="true">At the end of</span><DatePicker id="balances-as-of" label="At the end of" value={localDay(asOf)} minDate={localDay(company.firstDate)} maxDate={localDay(company.lastDate)} onChange={(day) => { if (day) setAsOf(dateText(day)); }} /></div></div>
    <ListDataTable label="Expense balances" columns={columns} rows={parsed?.success ? parsed.data.rows : []} getRowId={(row) => String(row.use)} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The balances could not be read." : null} emptyTitle="Nothing to compare" />
  </>;
}

/** Proves that what the documents say is owed, held or paid ahead is what the ledger says. */
export function ExpenseBalancesPage() {
  return <LedgerFrame title="Expense balances" description="What the documents say is owed to staff, held by staff, in petty cash and paid ahead, beside the ledger.">{(company) => <Balances key={company.id} company={company} />}</LedgerFrame>;
}
