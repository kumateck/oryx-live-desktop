import { useState } from "react";
import { CalendarPlus, Eye, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { formatMonthYear } from "@/shared/format/dates";
import { useMonthActions, useMonths } from "../hooks/use-month-runs";
import { useRead } from "../hooks/use-read";
import { requestStatus, runsSchema, type MonthRun } from "../lib/assets";
import type { LedgerCompany } from "../lib/ledger";
import { monthRuns, type RunKind } from "../lib/month-runs";
import { statementAmount } from "../lib/statements";
import { EntryLink, RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { MonthDialog, PrepareMonthDialog } from "./month-run-dialogs";
import { RequestStatus } from "./request-badges";
import { RequestDecision } from "./request-decision";

type Open = { step: "prepare"; month: string } | { step: "view" | "approve" | "reject"; run: MonthRun };

function Decision({ company, kind, run, approving, onClose }: { company: LedgerCompany; kind: RunKind; run: MonthRun; approving: boolean; onClose: () => void }) {
  const words = monthRuns[kind]; const { approve: [approve], reject: [reject] } = useMonthActions(kind); const base = { ...words.audit, companyId: company.id, id: run.id };
  return <RequestDecision title={`${words.noun} of ${formatMonthYear(run.month) ?? ""}`} detail={`${statementAmount(run.total, company.ledgerCurrency.symbol)} for ${run.count} ${run.count === 1 ? words.thing.toLowerCase() : `${words.thing.toLowerCase()}s`}.`} approving={approving} approveKey={words.approveKey} rejectKey={words.rejectKey}
    approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={onClose} />;
}

function Months({ company, kind }: { company: LedgerCompany; kind: RunKind }) {
  const words = monthRuns[kind]; const me = useCurrentUser(); const [open, setOpen] = useState<Open | null>(null);
  const query = useMonths(company, kind); const { data, problem } = useRead(query, runsSchema, "The months could not be read.");
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading months" />;
  const waiting = data.runs.find((run) => run.status === requestStatus.waiting); const next = data.next; const close = () => setOpen(null); const right = "text-right tabular-nums"; const rates = kind === "interest";
  return <>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-4 py-2"><p role="status" className="text-sm">{waiting ? `${formatMonthYear(waiting.month)} waits for approval.` : next ? <>Next is <span className="font-medium">{formatMonthYear(next)}</span>.</> : words.nothing}</p>
      {next && !waiting ? <PermissionGuard require={words.prepareKey}><Button size="sm" onClick={() => setOpen({ step: "prepare", month: next })}><CalendarPlus />Prepare {formatMonthYear(next)}</Button></PermissionGuard> : null}</div>
    {data.runs.length ? <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border bg-card"><Table aria-label={words.title} className="table-fixed"><TableHeader><TableRow><TableHead>Month</TableHead><TableHead className="text-right">{words.thing}s</TableHead><TableHead className="text-right">{words.amount}</TableHead>{rates ? <TableHead className="text-right whitespace-normal">Exchange difference</TableHead> : null}<TableHead>Entry</TableHead><TableHead>Prepared by</TableHead><TableHead className="w-48">Status</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
      <TableBody>{data.runs.map((run) => <TableRow key={run.id}><TableCell className="font-medium">{formatMonthYear(run.month)}</TableCell><TableCell className={right}>{run.count}</TableCell><TableCell className={right}>{statementAmount(run.total, null)}</TableCell>{rates ? <TableCell className={right}>{statementAmount(run.exchange, null)}</TableCell> : null}<TableCell>{run.entry ? <EntryLink id={run.entry.id} number={run.entry.number} company={company.id} /> : "–"}</TableCell><TableCell className="whitespace-normal break-words">{run.createdBy ?? "–"}</TableCell>
        <TableCell><RequestStatus status={run.status} reason={run.decisionReason} mine={run.createdById === me?.id} /></TableCell><TableCell><TableMenu label={`Actions for ${formatMonthYear(run.month) ?? "the month"}`} items={[{ id: "view", label: "Show the amounts", icon: Eye, onSelect: () => setOpen({ step: "view", run }) },
          run.status === requestStatus.waiting && run.createdById !== me?.id && { id: "approve", label: "Approve", icon: ThumbsUp, require: words.approveKey, onSelect: () => setOpen({ step: "approve", run }) }, run.status === requestStatus.waiting && { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: words.rejectKey, onSelect: () => setOpen({ step: "reject", run }) }]} /></TableCell></TableRow>)}</TableBody></Table></div>
      : <p className="text-sm text-muted-foreground">No month is prepared yet.</p>}
    {open?.step === "prepare" ? <PrepareMonthDialog company={company} kind={kind} month={open.month} onClose={close} /> : open?.step === "view" ? <MonthDialog company={company} kind={kind} run={open.run} onClose={close} /> : open ? <Decision company={company} kind={kind} run={open.run} approving={open.step === "approve"} onClose={close} /> : null}
  </>;
}

const page = (kind: RunKind) => function MonthRunsPage() {
  return <LedgerFrame title={monthRuns[kind].title} description={monthRuns[kind].description}>{(company) => <Months key={company.id} company={company} kind={kind} />}</LedgerFrame>;
};
export const DepreciationPage = page("depreciation");
export const LeaseInterestPage = page("interest");
