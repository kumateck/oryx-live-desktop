import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { LeaseScheduleRow } from "../lib/leases";
import { ledgerDate } from "../lib/ledger";
import { statementAmount } from "../lib/statements";

/** The plan of a lease: what is owed, the interest on it and what is paid. */
export function LeaseSchedule({ rows, symbol }: { rows: readonly LeaseScheduleRow[]; symbol: string | null }) {
  return <div className="max-h-96 overflow-y-auto rounded-lg border bg-card"><Table aria-label="Plan of the lease" className="table-fixed"><TableHeader><TableRow><TableHead>Day</TableHead>{["Owed before", "Interest", "Payment", "Owed after"].map((name) => <TableHead key={name} className="text-right">{name}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{rows.map((row) => <TableRow key={row.date}><TableCell>{ledgerDate(row.date)}</TableCell>{[row.opening, row.interest, row.payment, row.closing].map((amount, index) => <TableCell key={index} className="text-right tabular-nums">{statementAmount(amount, symbol)}</TableCell>)}</TableRow>)}</TableBody></Table></div>;
}
