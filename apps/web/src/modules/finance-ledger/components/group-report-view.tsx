import { useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { GroupReport, GroupRow, ReportView } from "../lib/group-statements";
import { currencyName, rateText } from "../lib/ledger";
import { shareText } from "../lib/groups";
import { statementAmount, statementRow } from "../lib/statements";
import { GroupAdjustments } from "./group-adjustments";
import { GroupDetailDialog } from "./group-detail-dialog";

/** The group figure stays in view when many companies make the table wider than the page. */
const groupColumn = "sticky right-0 border-l bg-card";
const plain = (amount: number | null) => amount === 0 ? "–" : statementAmount(amount, null);

function Row({ row, columns, onOpen }: { row: GroupRow; columns: number; onOpen: (row: GroupRow) => void }) {
  if (row.kind === statementRow.heading) return <TableRow className="hover:bg-transparent"><TableHead scope="colgroup" colSpan={columns + 3} className="pt-3 font-semibold text-foreground">{row.label}</TableHead></TableRow>;
  const account = row.kind === statementRow.account; const amount = "text-right tabular-nums whitespace-normal break-words";
  return <TableRow className={cn(row.kind === statementRow.calculated && "border-y-2 bg-muted/60 font-bold", row.kind === statementRow.total && "border-t font-medium")}>
    <TableCell className={cn("whitespace-normal break-words", account && "pl-6")}>{account && row.details.length ? <Button type="button" variant="link" className="h-auto p-0 text-left font-normal whitespace-normal text-foreground underline decoration-muted-foreground/50 underline-offset-2" onClick={() => onOpen(row)}>{row.number ? `${row.number} ` : ""}{row.label}</Button> : `${row.number ? `${row.number} ` : ""}${row.label}`}</TableCell>
    {row.companies.map((value, index) => <TableCell key={index} className={amount}>{plain(value)}</TableCell>)}
    <TableCell className={cn(amount, "text-muted-foreground")}>{plain(row.adjustments)}</TableCell><TableCell className={cn(amount, groupColumn, "font-medium")}>{plain(row.amount)}</TableCell></TableRow>;
}

/** One statement: a column for each company, one for the adjustments, and the group. A figure opens to the accounts behind it. */
export function GroupReportView({ report, view }: { report: GroupReport; view: ReportView }) {
  const [open, setOpen] = useState<GroupRow | null>(null); const rows = view === "balance-sheet" ? report.balanceSheet : report.profitAndLoss;
  if (view === "adjustments") return <GroupAdjustments report={report} />;
  if (!rows.length) return <p className="text-sm text-muted-foreground">There are no figures until the points above are solved.</p>;
  const title = view === "balance-sheet" ? "Combined balance sheet" : "Combined profit and loss"; const right = "text-right align-bottom whitespace-normal break-words";
  return <div className="min-h-0 flex-1 overflow-hidden rounded-lg border bg-card [&>[data-slot=table-container]]:max-h-full [&>[data-slot=table-container]]:overflow-auto">
    <Table aria-label={title} className="table-fixed" style={{ minWidth: `${13 + (report.columns.length + 2) * 7.25}rem` }}>
      <TableHeader className="sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_var(--border)]"><TableRow><TableHead className="w-52 align-bottom whitespace-normal">In {currencyName(report.currency)}</TableHead>
        {report.columns.map((column, index) => <TableHead key={column.companyId ?? `sum-${index}`} className={right}><div>{column.name}</div>{column.companyId ? <div className="text-xs font-normal text-muted-foreground">{shareText(column.share)}{column.closingRate && column.currency ? `, at ${rateText(Number(column.closingRate.toFixed(6)))} ${column.currency.symbol ?? column.currency.name ?? ""}` : ""}</div> : null}</TableHead>)}
        <TableHead className={right}>Adjustments</TableHead><TableHead className={cn(right, groupColumn)}>Group</TableHead></TableRow></TableHeader>
      <TableBody>{rows.map((row, index) => <Row key={`${index}:${row.label}`} row={row} columns={report.columns.length} onOpen={setOpen} />)}</TableBody>
    </Table>{open ? <GroupDetailDialog report={report} row={open} onClose={() => setOpen(null)} /> : null}</div>;
}
