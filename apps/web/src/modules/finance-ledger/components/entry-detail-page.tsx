import { useMemo, useState } from "react";
import { ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { formatMoney } from "@/shared/procurement/price";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useLedgerEntryQuery } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { factTypeLabel } from "../lib/facts";
import { decision, entryPath, entrySchema, entryStatusLabel, ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, rateText, type LedgerCompany, type LedgerEntry, needsAnother } from "../lib/ledger";
import { EntryBatches } from "./entry-batches";
import { EntryStepDialog, type EntryStep } from "./entry-step-dialog";
import { PreviewBadge, ProblemNote, StatusBadge } from "./ledger-frame";

function EntryLines({ entry, company }: { entry: LedgerEntry; company: LedgerCompany }) {
  const money = (amount: number) => amount ? formatMoney(amount, company.ledgerCurrency.symbol) : "";
  return <div className="rounded-lg border bg-card"><Table aria-label="Lines" className="table-fixed">
    <TableHeader><TableRow><TableHead className="w-[40%]">Account</TableHead><TableHead className="w-[28%]">Entered as</TableHead><TableHead className="w-[16%] text-right">Debit</TableHead><TableHead className="w-[16%] text-right">Credit</TableHead></TableRow></TableHeader>
    <TableBody>{entry.lines.map((line) => <TableRow key={line.id}>
      <TableCell className="whitespace-normal break-words"><div className="font-medium">{line.accountNumber} {line.accountName}</div>{line.party || line.document ? <div className="text-xs">{[line.party, line.document, line.dueDate ? `due ${ledgerDate(line.dueDate)}` : null].filter(Boolean).join(" · ")}</div> : null}{line.costCentre ? <div className="text-xs">Cost centre {line.costCentre}</div> : null}{line.note ? <div className="text-xs text-muted-foreground">{line.note}</div> : null}</TableCell>
      <TableCell className="whitespace-normal">{formatMoney(line.currencyAmount, line.currency.symbol)}{line.rate ? <div className="text-xs text-muted-foreground">Rate {rateText(line.rate)}{line.rateDate ? ` of ${ledgerDate(line.rateDate)}` : ""}</div> : null}</TableCell>
      <TableCell className="text-right">{money(line.debit)}</TableCell><TableCell className="text-right">{money(line.credit)}</TableCell></TableRow>)}</TableBody>
    <TableFooter><TableRow><TableCell colSpan={2}>Total</TableCell><TableCell className="text-right">{money(entry.lines.reduce((sum, line) => sum + line.debit, 0))}</TableCell><TableCell className="text-right">{money(entry.lines.reduce((sum, line) => sum + line.credit, 0))}</TableCell></TableRow></TableFooter>
  </Table></div>;
}

function EntryDetail({ id, company }: { id: string; company: LedgerCompany }) {
  const me = useCurrentUser();
  const [step, setStep] = useState<EntryStep | null>(null);
  const query = useLedgerEntryQuery({ ...ledgerAudit.entries, companyId: company.id, id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? entrySchema.safeParse(query.currentData) : null, [query.currentData]);
  const crumbs = [{ label: "Ledger entries", to: ledgerPath("entries", company.id) }];
  if (query.isLoading || (query.isFetching && !query.currentData)) return <DetailPageSkeleton label="Loading entry" />;
  if (query.error || !parsed?.success) return <article className="space-y-4"><PageHeader title="Entry" crumbs={crumbs} /><ProblemNote message={query.error ? apiErrorMessage(query.error) : "The entry could not be read."} onRetry={() => void query.refetch()} /></article>;
  const entry = parsed.data;
  const title = entry.number ? `Entry ${entry.number}` : "Entry";
  const waiting = entry.status === decision.waiting; const mine = needsAnother(entry, me?.id);
  const link = (other: { id: string; number: number | null }) => <Link className="underline" to={entryPath(other.id, company.id)}>{other.number ? `entry ${other.number}` : "an entry awaiting approval"}</Link>;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={title} crumbs={[...crumbs, { label: title }]} actions={<>
      {waiting && !mine ? <PermissionGuard require={ledgerKeys.approveEntry}><Button size="sm" onClick={() => setStep("approve")}><ThumbsUp />Approve</Button></PermissionGuard> : null}
      {waiting ? <PermissionGuard require={ledgerKeys.rejectEntry}><Button size="sm" variant="outline" className="text-destructive" onClick={() => setStep("reject")}><ThumbsDown />Reject</Button></PermissionGuard> : null}
      {entry.status === decision.approved && !entry.reverses && !entry.reversedBy ? <PermissionGuard require={ledgerKeys.reverseEntry}><Button size="sm" variant="outline" onClick={() => setStep("reverse")}><Undo2 />Reverse</Button></PermissionGuard> : null}</>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><StatusBadge status={entry.status} label={entryStatusLabel(entry.status)} /><PreviewBadge /><span className="text-muted-foreground">{company.legalName} · dated {ledgerDate(entry.date)}</span></div>
    <p className="break-words">{entry.reason}</p>
    <EntryLines entry={entry} company={company} />
    {entry.stock.length ? <EntryBatches moves={entry.stock} company={company} /> : null}
    <div className="space-y-1 text-sm text-muted-foreground">
      {entry.source ? <p>Posted by ORYX on {formatDateTime(entry.createdAt)} from {factTypeLabel(entry.source.type).toLowerCase()} {entry.source.reference ?? ""}, by version {entry.source.ruleVersion} of its posting rule. The approved rule stands in for an approver.</p>
        : <p>Prepared by {entry.createdBy ?? "–"} on {formatDateTime(entry.createdAt)}</p>}
      {entry.decidedAt && !entry.source ? <p>{entry.status === decision.approved ? "Approved" : "Rejected"} by {entry.decidedBy ?? "–"} on {formatDateTime(entry.decidedAt)}{entry.decisionReason ? `: ${entry.decisionReason}` : ""}</p> : null}
      {waiting && mine ? <p>You prepared this entry, so another person must approve it.</p> : null}
      {entry.reverses ? <p>This reverses {link(entry.reverses)}.</p> : null}
      {entry.reversedBy ? <p>{entry.reversedBy.status === decision.approved ? "Reversed by" : "A reversal is waiting:"} {link(entry.reversedBy)}.</p> : null}</div>
    {step ? <EntryStepDialog step={step} entry={entry} company={company} onClose={() => setStep(null)} /> : null}
  </article>;
}

export function EntryDetailPage() {
  const { id = "" } = useParams();
  const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading entry" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <EntryDetail key={id} id={id} company={state.company} />;
}
