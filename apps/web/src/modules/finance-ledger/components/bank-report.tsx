import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useKeptBankReportQuery } from "../api/bank-api";
import { bankReportSchema, lineName, type BankAgreement, type BankReport } from "../lib/bank";
import { ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { ProblemNote } from "./ledger-frame";
import { statementAmount } from "../lib/statements";

/** From the balance of the books to the balance of the bank, line by line. */
export function BankReportView({ report }: { report: BankReport }) {
  const money = (amount: number) => statementAmount(amount, report.currency.symbol);
  const total = (label: string, amount: number) => <TableRow className="font-medium"><TableCell className="whitespace-normal" colSpan={2}>{label}</TableCell><TableCell className="text-right tabular-nums">{money(amount)}</TableCell></TableRow>;
  return <div className="space-y-2">{report.blocked ? <p role="status" className="text-sm text-destructive">{report.blocked}</p> : <p role="status" className="text-sm">The bank and the books agree once these differences are taken into account.</p>}
    <div className="rounded-lg border bg-card"><Table aria-label="The bank and the books" className="table-fixed"><colgroup><col className="w-32" /><col /><col className="w-44" /></colgroup><TableBody>
      {total(`In the books at ${ledgerDate(report.asOf)}`, report.ledgerBalance)}
      {report.ledgerOnly.length ? <TableRow><TableCell colSpan={3} className="text-sm text-muted-foreground">In the books, not at the bank yet</TableCell></TableRow> : null}
      {report.ledgerOnly.map((line) => <TableRow key={line.id}><TableCell>{ledgerDate(line.date)}</TableCell><TableCell className="whitespace-normal break-words">{line.description}<div className="text-xs text-muted-foreground">Entry {line.entryNumber}{line.reference ? `, ${line.reference}` : ""}</div></TableCell><TableCell className="text-right tabular-nums">{money(-line.amount)}</TableCell></TableRow>)}
      {report.statementOnly.length ? <TableRow><TableCell colSpan={3} className="text-sm text-muted-foreground">At the bank, not in the books</TableCell></TableRow> : null}
      {report.statementOnly.map((line) => <TableRow key={line.id}><TableCell>{ledgerDate(line.date)}</TableCell><TableCell className="whitespace-normal break-words">{lineName(line)}<div className="text-xs text-muted-foreground">{line.explanation ? `${line.explanation}${line.explainedBy ? ` (${line.explainedBy})` : ""}` : line.matchId ? "In the books on a later day" : <span className="text-destructive">Not explained yet</span>}</div></TableCell><TableCell className="text-right tabular-nums">{money(line.amount)}</TableCell></TableRow>)}
      {total("At the bank", report.statementBalance)}</TableBody></Table></div>
    {report.coveredTo ? <p className="text-xs text-muted-foreground">Statements are imported up to {ledgerDate(report.coveredTo)}.</p> : null}</div>;
}

/** The report as it was when it was prepared, whatever changed since. */
export function KeptReportDialog({ company, record, onClose }: { company: LedgerCompany; record: BankAgreement; onClose: () => void }) {
  const query = useKeptBankReportQuery({ ...ledgerAudit.bank, companyId: company.id, id: record.id }); const parsed = useMemo(() => query.currentData ? bankReportSchema.safeParse(query.currentData) : null, [query.currentData]);
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-3xl"><DialogHeader><DialogTitle>Report of {ledgerDate(record.asOf)}</DialogTitle><DialogDescription>As prepared by {record.createdBy ?? "–"} on {formatDateTime(record.createdAt)}.</DialogDescription></DialogHeader>
    <DialogBody>{query.isLoading ? <PageSkeleton label="Loading the report" /> : query.error || !parsed?.success ? <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The report could not be read."} onRetry={() => void query.refetch()} /> : <BankReportView report={parsed.data} />}</DialogBody>
    <DialogFooter><Button onClick={onClose}>Close</Button></DialogFooter></DialogContent></Dialog>;
}
