import { useMemo } from "react";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { formatDateTime } from "@/shared/format/dates";
import { formatMoney } from "@/shared/procurement/price";
import { useBankStatementsQuery } from "../api/bank-api";
import { statementFormat, statementSchema, type BankAccount, type BankStatement } from "../lib/bank";
import { ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";

const column = dataTableColumns<BankStatement>();

export function BankStatements({ company, account }: { company: LedgerCompany; account: BankAccount }) {
  const table = useServerTable({ pageSize: 20 });
  const query = useBankStatementsQuery({ ...ledgerAudit.bank, companyId: company.id, id: account.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => { const money = (amount: number) => rightCell(formatMoney(amount, account.currency.symbol)); return column.columns([
    column.accessor("fromDate", { header: "Covers", size: 190, cell: ({ row: { original } }) => twoLines(`${ledgerDate(original.fromDate)} to ${ledgerDate(original.toDate)}`) }),
    column.accessor("fileName", { header: "File", size: 190, cell: ({ row: { original } }) => twoLines(original.fileName, statementFormat(original.format)) }),
    column.accessor("opening", { header: rightHead("Balance before"), size: 130, cell: ({ row }) => money(row.original.opening) }),
    column.accessor("closing", { header: rightHead("Balance after"), size: 130, cell: ({ row }) => money(row.original.closing) }),
    column.accessor("newLines", { header: rightHead("New lines"), size: 85, cell: ({ row: { original } }) => rightCell(<><div>{original.newLines}</div>{original.knownLines ? <div className="text-xs whitespace-normal text-muted-foreground">{original.knownLines} known before</div> : null}</>) }),
    column.accessor("createdAt", { header: "Imported by", size: 145, cell: ({ row: { original } }) => twoLines(original.createdBy ?? "–", formatDateTime(original.createdAt)) }),
  ]); }, [account.currency.symbol]);
  return <PagedTable label="Statements" query={query} schema={statementSchema} table={table} columns={columns} unread="The statements could not be read." empty="No statement imported yet" />;
}
