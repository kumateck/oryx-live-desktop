import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { companiesOf, type GroupAdjustment, type GroupReport } from "../lib/group-statements";
import { statementAmount } from "../lib/statements";

function Adjustment({ item, report }: { item: GroupAdjustment; report: GroupReport }) {
  const names = companiesOf(report, item); const right = "text-right tabular-nums";
  return <><TableRow className="hover:bg-transparent"><TableHead scope="colgroup" colSpan={3} className="h-auto pt-3 whitespace-normal font-semibold text-foreground">{item.label}{names ? <span className="font-normal text-muted-foreground">: {names}</span> : null}</TableHead></TableRow>
    {item.lines.map((line, index) => <TableRow key={index}><TableCell className="pl-6 whitespace-normal break-words">{line.number ? `${line.number} ` : ""}{line.label}</TableCell><TableCell className={right}>{line.amount > 0 ? statementAmount(line.amount, null) : ""}</TableCell><TableCell className={right}>{line.amount < 0 ? statementAmount(-line.amount, null) : ""}</TableCell></TableRow>)}</>;
}

/** Every adjustment with its lines. Debits equal credits in each, so the group figures can be added up by hand. */
export function GroupAdjustments({ report }: { report: GroupReport }) {
  if (!report.adjustments.length) return <p className="text-sm text-muted-foreground">Nothing had to be adjusted.</p>;
  return <div className="min-h-0 flex-1 overflow-hidden rounded-lg border bg-card [&>[data-slot=table-container]]:max-h-full [&>[data-slot=table-container]]:overflow-y-auto"><Table aria-label="Adjustments" className="table-fixed">
    <TableHeader className="sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_var(--border)]"><TableRow><TableHead>Account</TableHead><TableHead className="w-44 text-right">Debit</TableHead><TableHead className="w-44 text-right">Credit</TableHead></TableRow></TableHeader>
    <TableBody>{report.adjustments.map((item, index) => <Adjustment key={`${index}:${item.kind}`} item={item} report={report} />)}</TableBody></Table></div>;
}
