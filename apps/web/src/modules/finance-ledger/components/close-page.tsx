import { useMemo, useState } from "react";
import { ArrowRight, PenLine, Scale } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useCloseMonthQuery, useCloseOverviewQuery } from "../api/ledger-api";
import { closeAccess, factsAccess } from "../lib/access";
import { closeMonthSchema, closeOverviewSchema, monthName, monthStatus, revaluationPage, shownMonth, signResultLabel, taskPage, taskState, taskStateLabel, type CloseMonthDetail, type CloseTask, type Reopening } from "../lib/closing";
import { decision, ledgerAudit, ledgerKeys, ledgerPath, needsAnother, type LedgerCompany } from "../lib/ledger";
import { AskReopeningDialog, CloseMonthDialog, DecideReopeningDialog, RevaluationDialog, SignDialog } from "./close-dialogs";
import { CloseYears } from "./close-years";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

type Step = { kind: "sign"; task: CloseTask } | { kind: "close" | "ask" | "revalue" } | { kind: "decide"; request: Reopening; approving: boolean };

function TaskRow({ company, task, open, onStep }: { company: LedgerCompany; task: CloseTask; open: boolean; onStep: (step: Step) => void }) {
  const me = useCurrentUser(); const mayBeSigned = task.canSign && (task.signerId === null || task.signerId === me?.id);
  const page = taskPage(task, company.id);
  return <TableRow>
    <TableCell className="whitespace-normal align-top font-medium break-words">{task.name}</TableCell>
    <TableCell className="whitespace-normal align-top break-words"><p>{task.detail}</p>{task.canSign && !mayBeSigned ? <p className="text-xs text-muted-foreground">Another person signs this. The finance settings say who.</p> : null}
      {task.signedBy ? <p className="text-xs text-muted-foreground">{task.result === null ? "Signed" : signResultLabel(task.result)}: {task.evidence} ({task.signedBy}, {formatDateTime(task.signedAt)}){task.outdated ? ". The books changed since." : ""}</p> : null}</TableCell>
    <TableCell className="align-top">{open ? <Badge variant={task.state === taskState.ready ? "default" : task.state === taskState.blocked ? "destructive" : "secondary"}>{taskStateLabel(task)}</Badge> : <Badge variant="outline">Done</Badge>}</TableCell>
    <TableCell className="align-top">{open ? <TableMenu label={`Actions for ${task.name}`} items={[
      mayBeSigned && { id: "sign", label: task.signedBy ? "Sign again" : "Sign", icon: PenLine, require: ledgerKeys.signTask, onSelect: () => onStep({ kind: "sign", task }) },
      task.page === revaluationPage && { id: "rates", label: "Look at rates", icon: Scale, require: closeAccess, onSelect: () => onStep({ kind: "revalue" }) },
      page && { id: "page", label: page.label, icon: ArrowRight, require: page.access, to: page.to },
    ]} /> : null}</TableCell>
  </TableRow>;
}

function ReopeningNote({ request, onStep }: { request: Reopening; onStep: (step: Step) => void }) {
  const me = useCurrentUser(); const mine = request.createdById === me?.id; const another = needsAnother(request, me?.id);
  return <div role="status" className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/50 px-3 py-2 text-sm"><p className="min-w-0 flex-1 break-words">{request.createdBy ?? "Somebody"} asked to open this month again: {request.reason}{another ? " Another person must approve it." : ""}</p>
    {another ? null : <PermissionGuard require={ledgerKeys.approveReopening}><Button size="sm" onClick={() => onStep({ kind: "decide", request, approving: true })}>Approve</Button></PermissionGuard>}
    <PermissionGuard require={ledgerKeys.rejectReopening}><Button size="sm" variant="outline" onClick={() => onStep({ kind: "decide", request, approving: false })}>{mine ? "Withdraw" : "Reject"}</Button></PermissionGuard></div>;
}

function MonthHeader({ company, month, onStep }: { company: LedgerCompany; month: CloseMonthDetail; onStep: (step: Step) => void }) {
  const open = month.status !== monthStatus.closed; const left = month.tasks.filter((task) => task.state !== taskState.ready).length; const last = month.closings[0];
  const waits = month.reopenings.some((item) => item.status === decision.waiting);
  return <div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><h2 className="text-base font-semibold">{monthName(month.startDate)}</h2>
    <p className="text-sm text-muted-foreground">{!open ? `Closed by ${last?.closedBy ?? "somebody"}${last ? ` on ${formatDateTime(last.closedAt)}` : ""}.` : left ? `${left} of ${month.tasks.length} tasks left.` : month.signedByMe ? "Everything is ready. You signed a task, so another person must close it." : "Everything is ready."}
      {!open && month.lateFacts ? <> {month.lateFacts === 1 ? "1 fact of this month came" : `${month.lateFacts} facts of this month came`} too late and {month.lateFacts === 1 ? "waits" : "wait"}. <PermissionGuard require={factsAccess}><Link className="underline" to={ledgerPath("waiting", company.id)}>Open facts</Link></PermissionGuard></> : null}</p></div>
    {open ? <PermissionGuard require={ledgerKeys.closeMonth}><Button size="sm" disabled={!month.ready || month.signedByMe} onClick={() => onStep({ kind: "close" })}>Close month</Button></PermissionGuard>
      : month.isLastClosed && !waits ? <PermissionGuard require={ledgerKeys.askReopening}><Button size="sm" variant="outline" onClick={() => onStep({ kind: "ask" })}>Open again</Button></PermissionGuard> : null}</div>;
}

function MonthTasks({ company, period }: { company: LedgerCompany; period: string }) {
  const query = useCloseMonthQuery({ ...ledgerAudit.close, companyId: company.id, periodId: period }, { refetchOnMountOrArgChange: true, refetchOnFocus: true });
  const parsed = useMemo(() => query.currentData ? closeMonthSchema.safeParse(query.currentData) : null, [query.currentData]);
  const [step, setStep] = useState<Step | null>(null); const done = () => setStep(null);
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The tasks of this month could not be read."} onRetry={() => void query.refetch()} />;
  if (!parsed?.success) return <div role="status" aria-label="Loading tasks" className="min-h-0 flex-1 space-y-2">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-10 w-full" />)}</div>;
  const month = parsed.data; const open = month.status !== monthStatus.closed; const request = month.reopenings.find((item) => item.status === decision.waiting);
  return <><MonthHeader company={company} month={month} onStep={setStep} />
    {request ? <ReopeningNote request={request} onStep={setStep} /> : null}
    <div className="min-h-64 flex-1 overflow-hidden rounded-lg border bg-card [&>[data-slot=table-container]]:max-h-full [&>[data-slot=table-container]]:overflow-y-auto"><Table aria-label={`Tasks of ${monthName(month.startDate)}`} className="table-fixed">
      <TableHeader className="sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_var(--border)]"><TableRow><TableHead className="w-56">Task</TableHead><TableHead>What ORYX found</TableHead><TableHead className="w-32">State</TableHead><TableHead className="w-14"><TableMenuHeader /></TableHead></TableRow></TableHeader>
      <TableBody>{month.tasks.map((task) => <TaskRow key={task.key} company={company} task={task} open={open} onStep={setStep} />)}</TableBody></Table></div>
    {step?.kind === "sign" ? <SignDialog company={company} month={month} task={step.task} onClose={done} /> : null}
    {step?.kind === "close" ? <CloseMonthDialog company={company} month={month} onClose={done} /> : null}
    {step?.kind === "ask" ? <AskReopeningDialog company={company} month={month} onClose={done} /> : null}
    {step?.kind === "revalue" ? <RevaluationDialog company={company} month={month} onClose={done} /> : null}
    {step?.kind === "decide" ? <DecideReopeningDialog company={company} month={month} request={step.request} approving={step.approving} onClose={done} /> : null}</>;
}

function Closing({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams();
  const query = useCloseOverviewQuery({ ...ledgerAudit.close, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.data ? closeOverviewSchema.safeParse(query.data) : null, [query.data]);
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The months could not be read."} onRetry={() => void query.refetch()} />;
  if (!parsed?.success) return <div role="status" aria-label="Loading months"><Skeleton className="h-24 w-full" /></div>;
  const { years } = parsed.data; const month = shownMonth(years, params.get("period"));
  if (!month) return <p className="text-sm text-muted-foreground">This company has no months yet.</p>;
  return <><CloseYears company={company} years={years} shown={month.id} onChoose={(period) => setParams({ company: company.id, period })} /><MonthTasks key={month.id} company={company} period={month.id} /></>;
}

/** Closing a month: what must be right first, who signed for it, and opening it again. */
export function ClosePage() {
  return <LedgerFrame title="Month close" description="Close each month once every task is ready or signed. After that nothing can be posted in it.">{(company) => <Closing key={company.id} company={company} />}</LedgerFrame>;
}
