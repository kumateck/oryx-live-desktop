import { useMemo } from "react";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { formatMonthYear } from "@/shared/format/dates";
import { money } from "@/shared/payroll/money";
import { loanMonthLabels, type LoanMonth } from "./staff-loans-api";

const column = dataTableColumns<LoanMonth>();
/** The months a loan is taken back from pay, and which of them already were. */
export function LoanMonths({ months }: { months: LoanMonth[] }) {
  const columns = useMemo(() => column.columns([
    column.accessor((row) => formatMonthYear(row.month) ?? "", { id: "month", header: "Month", size: 100 }),
    column.accessor((row) => money(row.amount), { id: "amount", header: "Amount (GHS)", size: 125 }),
    column.accessor((row) => loanMonthLabels[row.state], { id: "state", header: "Status", size: 170, cell: ({ row }) => <span className="break-words">{loanMonthLabels[row.original.state]}</span> }),
  ]), []);
  return <ListDataTable label="Taken from pay" columns={columns} rows={months} getRowId={(row) => row.month} />;
}
