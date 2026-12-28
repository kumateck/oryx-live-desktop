import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAccess } from "@/shared/auth/use-access";
import { movementsAccess } from "../lib/access";
import { detailPath, type GroupReport, type GroupRow } from "../lib/group-statements";
import { statementAmount } from "../lib/statements";

/** The accounts of the companies behind one group figure. Only companies this person may open are listed; the rest is one sum. */
export function GroupDetailDialog({ report, row, onClose }: { report: GroupReport; row: GroupRow; onClose: () => void }) {
  const { allows } = useAccess(); const right = "text-right tabular-nums"; const symbol = report.currency.symbol; const listed = row.details.reduce((sum, item) => sum + item.amount, 0);
  const rest = Number((row.companies.reduce((sum, item) => sum + item, 0) - listed).toFixed(6)); const column = (id: string) => report.columns.find((item) => item.companyId === id);
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-3xl"><DialogHeader><DialogTitle>{row.number ? `${row.number} ` : ""}{row.label}</DialogTitle><DialogDescription>The accounts that make up this figure, in the books of each company and in the currency of the group.</DialogDescription></DialogHeader>
    <DialogBody><Table aria-label="Accounts behind the figure" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[52%]">Account</TableHead><TableHead className={right}>In its own books</TableHead><TableHead className={right}>In the group</TableHead></TableRow></TableHeader>
      <TableBody>{row.details.map((item) => <TableRow key={`${item.companyId}:${item.accountId}`}><TableCell className="whitespace-normal break-words"><div>{allows(movementsAccess) ? <Link className="underline" to={detailPath(item)}>{item.number} {item.name}</Link> : `${item.number} ${item.name}`}</div><div className="text-xs text-muted-foreground">{column(item.companyId)?.name}</div></TableCell>
        <TableCell className={right}>{statementAmount(item.ledger, column(item.companyId)?.currency?.symbol ?? null)}</TableCell><TableCell className={right}>{statementAmount(item.amount, symbol)}</TableCell></TableRow>)}
        {rest ? <TableRow><TableCell colSpan={2}>Companies you cannot open</TableCell><TableCell className={right}>{statementAmount(rest, symbol)}</TableCell></TableRow> : null}
        {row.adjustments ? <TableRow><TableCell colSpan={2}>Adjustments</TableCell><TableCell className={right}>{statementAmount(row.adjustments, symbol)}</TableCell></TableRow> : null}</TableBody>
      <TableFooter><TableRow><TableCell colSpan={2}>Group</TableCell><TableCell className={right}>{statementAmount(row.amount, symbol)}</TableCell></TableRow></TableFooter></Table></DialogBody>
    <DialogFooter><Button variant="outline" onClick={onClose}>Close</Button></DialogFooter></DialogContent></Dialog>;
}
