import type { ReactNode } from "react";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ledgerDate, roleLabel } from "../lib/ledger";
import { isLoan, payItemKindLabel, type Payroll } from "../lib/payroll";
import { statementAmount } from "../lib/statements";

const Figure = ({ label, value }: { label: string; value: string }) => <div className="min-w-0 rounded-lg border bg-card px-4 py-2"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="break-words font-medium tabular-nums">{value}</dd></div>;
interface Row { key: string; name: ReactNode; note: string; amount: number }

function Totals({ title, name, note, rows, total, symbol }: { title: string; name: string; note: string; rows: readonly Row[]; total?: number; symbol: string | null }) {
  return <section aria-label={title} className="min-w-0 rounded-lg border bg-card"><h2 className="px-4 py-2 font-medium">{title}</h2><Table aria-label={title} className="table-fixed">
    <TableHeader><TableRow><TableHead>{name}</TableHead><TableHead className="w-[28%]">{note}</TableHead><TableHead className="w-40 text-right">Amount</TableHead></TableRow></TableHeader>
    <TableBody>{rows.map((row) => <TableRow key={row.key}><TableCell className="whitespace-normal break-words">{row.name}</TableCell><TableCell className="whitespace-normal break-words">{row.note}</TableCell><TableCell className="text-right tabular-nums">{statementAmount(row.amount, symbol)}</TableCell></TableRow>)}</TableBody>
    {total === undefined ? null : <TableFooter><TableRow><TableCell colSpan={2}>Total</TableCell><TableCell className="text-right tabular-nums">{statementAmount(total, symbol)}</TableCell></TableRow></TableFooter>}
  </Table></section>;
}
const second = (first: string, then: string | null) => <><div>{first}</div>{then ? <div className="text-xs text-muted-foreground">{then}</div> : null}</>;

/** The figures of a payroll as the books hold them. The totals are the server's. */
export function PayrollTotals({ payroll }: { payroll: Payroll }) {
  const symbol = payroll.currency.symbol; const amount = (value: number) => statementAmount(value, symbol);
  return <>
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5"><Figure label="Gross pay" value={amount(payroll.grossPay)} /><Figure label="Taken off" value={amount(payroll.deductions)} /><Figure label="Net pay" value={amount(payroll.netPay)} /><Figure label="Employer cost on top" value={amount(payroll.employerCost)} /><Figure label="People" value={payroll.people.toLocaleString("en-US")} /></dl>
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="grid min-w-0 gap-4"><Totals title="Where the cost goes" name="Department" note="Account" symbol={symbol} total={Number((payroll.grossPay + payroll.employerCost).toFixed(2))} rows={payroll.costs.map((row, index) => ({ key: String(index), name: second(row.department, row.workCentre), note: row.account ?? "–", amount: row.amount }))} />
        <Totals title="Pay items" name="Item" note="Kind" symbol={symbol} rows={payroll.items.map((row, index) => ({ key: String(index), name: row.name, note: payItemKindLabel(row.kind), amount: row.amount }))} /></div>
      <Totals title="Who is owed" name="Who" note="Due" symbol={symbol} rows={payroll.debts.map((row, index) => ({ key: String(index), name: second(row.body ?? "–", roleLabel(row.use)), note: isLoan(String(row.use)) ? "Loan paid back" : ledgerDate(row.dueDate), amount: row.amount }))} />
    </div>
    <p className="text-xs text-muted-foreground">Figures that stand for few people are joined, so no figure shows the pay of one person. A loan repayment lowers what staff owe.</p></>;
}
