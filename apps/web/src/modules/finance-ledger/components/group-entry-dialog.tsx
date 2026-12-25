import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { FinanceGroup, GroupEntry } from "../lib/groups";
import { ledgerDate } from "../lib/ledger";
import { statementAmount } from "../lib/statements";

export function GroupEntryDialog({ group, entry, title, onClose }: { group: FinanceGroup; entry: GroupEntry; title: string; onClose: () => void }) {
  const right = "text-right tabular-nums"; const money = (amount: number) => amount ? statementAmount(amount, group.currency.symbol) : "";
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-2xl"><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{ledgerDate(entry.date)}. {entry.reason}</DialogDescription></DialogHeader>
    <DialogBody className="space-y-3"><Table aria-label="Lines" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[56%]">Account</TableHead><TableHead className={right}>Debit</TableHead><TableHead className={right}>Credit</TableHead></TableRow></TableHeader>
      <TableBody>{entry.lines.map((line, index) => <TableRow key={index}><TableCell className="whitespace-normal break-words">{line.number ? `${line.number} ` : ""}{line.label}</TableCell><TableCell className={right}>{money(line.debit)}</TableCell><TableCell className={right}>{money(line.credit)}</TableCell></TableRow>)}</TableBody>
      <TableFooter><TableRow><TableCell>Total</TableCell><TableCell className={right}>{money(entry.total)}</TableCell><TableCell className={right}>{money(entry.total)}</TableCell></TableRow></TableFooter></Table>
      <p className="text-sm text-muted-foreground">Prepared by {entry.createdBy ?? "–"}{entry.decidedBy ? `, decided by ${entry.decidedBy}` : ""}{entry.decisionReason ? `: ${entry.decisionReason}` : ""}.{entry.company ? ` The outside owners of ${entry.company} take their part.` : ""}</p></DialogBody>
    <DialogFooter><Button variant="outline" onClick={onClose}>Close</Button></DialogFooter></DialogContent></Dialog>;
}
