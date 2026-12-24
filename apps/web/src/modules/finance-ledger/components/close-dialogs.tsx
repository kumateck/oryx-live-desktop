import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useApproveReopeningMutation, useAskReopeningMutation, useCloseMonthMutation, usePostRevaluationMutation, useRejectReopeningMutation, useRevaluationQuery, useSignCloseTaskMutation } from "../api/ledger-api";
import { monthName, revaluationSchema, signFormSchema, signResultNumber, signResults, type CloseMonthDetail, type CloseTask, type Reopening, type Revaluation, type SignFormValues } from "../lib/closing";
import { currencyName, ledgerAudit, ledgerDate, ledgerKeys, rateText, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { ProblemNote } from "./ledger-frame";

interface StepProps { company: LedgerCompany; month: CloseMonthDetail; onClose: () => void }

/** Signs one task for the figures shown. When they change meanwhile the server asks to look again. */
export function SignDialog({ company, month, task, onClose }: StepProps & { task: CloseTask }) {
  const permission = usePermissionAction(ledgerKeys.signTask);
  const [sign, signing] = useSignCloseTaskMutation();
  const [message, setMessage] = useState("");
  const form = useForm<SignFormValues>({ resolver: zodResolver(signFormSchema), defaultValues: { result: null, evidence: "" } });
  const fields: WizardField<SignFormValues>[] = [
    { type: InputTypes.SELECT, name: "result", label: "Result", mode: "single", source: "sync", options: [...signResults], required: true },
    { type: InputTypes.TEXTAREA, name: "evidence", label: "What proves it", required: true, placeholder: "For example, bank statement 12 of 31 January" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const result = signResultNumber(values.result?.value); if (result === undefined) return;
    setMessage("");
    const answer = await sign({ ...ledgerAudit.close, companyId: company.id, periodId: month.id, domainEntitiesFinanceLedgerSignFinanceCloseTaskRequest: { task: task.key, result, evidence: values.evidence, seen: task.seen } });
    if ("error" in answer) { setMessage(apiErrorMessage(answer.error)); return; }
    toast.success(result === 2 ? "Problem recorded" : "Task signed"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={task.name} description={task.detail} form={form} fields={fields} columns="" submitLabel="Sign" busy={signing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={<p className="rounded-md bg-muted p-2 text-sm">Your name and the time are kept. If you sign a task of this month, another person must close it, unless the finance settings say otherwise.</p>} />;
}

export function CloseMonthDialog({ company, month, onClose }: StepProps) {
  const [close] = useCloseMonthMutation(); const name = monthName(month.startDate);
  return <ConfirmActionDialog title={`Close ${name}?`} description="Nothing can be posted, matched or reversed in it any more. Opening it again needs a reason and a second person." confirmLabel="Close month" busyLabel="Closing…" destructive={false}
    require={ledgerKeys.closeMonth} onClose={onClose} onConfirm={async () => {
      const result = await close({ ...ledgerAudit.close, companyId: company.id, periodId: month.id }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success(`${name} is closed`); return null;
    }} />;
}

export function AskReopeningDialog({ company, month, onClose }: StepProps) {
  const [ask] = useAskReopeningMutation(); const name = monthName(month.startDate);
  return <ReasonDialog title={`Ask to open ${name} again?`} description="Another person approves it. Every task is then signed again before the month can close." label="Reason" confirmLabel="Send for approval" busyLabel="Sending…" maxLength={500}
    require={ledgerKeys.askReopening} onClose={onClose} onConfirm={async (reason) => {
      const result = await ask({ ...ledgerAudit.close, companyId: company.id, periodId: month.id, domainEntitiesFinanceLedgerReopenFinancePeriodRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Request sent for approval"); return null;
    }} />;
}

export function DecideReopeningDialog({ company, month, request, approving, onClose }: StepProps & { request: Reopening; approving: boolean }) {
  const [approve] = useApproveReopeningMutation(); const [reject] = useRejectReopeningMutation();
  const base = { ...ledgerAudit.close, companyId: company.id, id: request.id }; const name = monthName(month.startDate);
  if (approving) return <ConfirmActionDialog title={`Open ${name} again?`} description={`Reason given: ${request.reason}`} confirmLabel="Open month" busyLabel="Opening…" require={ledgerKeys.approveReopening} onClose={onClose} onConfirm={async () => {
    const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error);
    toast.success(`${name} is open again`); return null;
  }} />;
  return <ReasonDialog title="Reject the request?" description={`${name} stays closed.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectReopening} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Request rejected"); return null;
  }} />;
}

function RevaluationTable({ work, symbol }: { work: Revaluation; symbol: string | null }) {
  return <Table aria-label="Open balances in other currencies" className="table-fixed"><TableHeader><TableRow><TableHead className="w-48">Account</TableHead><TableHead className="text-right">In its currency</TableHead><TableHead className="text-right">In the books</TableHead>
    <TableHead className="w-40 text-right">Rate</TableHead><TableHead className="text-right">Worth</TableHead><TableHead className="text-right">Difference</TableHead></TableRow></TableHeader>
    <TableBody>{work.lines.map((line) => <TableRow key={`${line.accountId}:${line.currency.id}`}>
      <TableCell className="whitespace-normal break-words">{line.number} {line.name}</TableCell><TableCell className="text-right tabular-nums">{statementAmount(line.currencyAmount, line.currency.symbol)}</TableCell><TableCell className="text-right tabular-nums">{statementAmount(line.ledger, symbol)}</TableCell>
      <TableCell className="whitespace-normal text-right tabular-nums">{line.rate === null ? <span className="text-destructive">No approved rate</span> : <>1 {line.rateBase?.symbol} = {rateText(line.rate)} {line.rateQuote?.symbol}{line.rateDate ? <span className="block text-xs text-muted-foreground">{ledgerDate(line.rateDate)}</span> : null}</>}</TableCell>
      <TableCell className="text-right tabular-nums">{line.value === null ? "–" : statementAmount(line.value, symbol)}</TableCell><TableCell className="text-right tabular-nums">{line.difference === null ? "–" : statementAmount(line.difference, symbol)}</TableCell></TableRow>)}</TableBody></Table>;
}

/** What open balances are worth at the last rate of the month, and the entry that puts the books there for one day. */
export function RevaluationDialog({ company, month, onClose }: StepProps) {
  const permission = usePermissionAction(ledgerKeys.postRevaluation);
  const query = useRevaluationQuery({ ...ledgerAudit.close, companyId: company.id, periodId: month.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? revaluationSchema.safeParse(query.currentData) : null, [query.currentData]);
  const [post, posting] = usePostRevaluationMutation();
  const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const work = parsed?.success ? parsed.data : null; const symbol = company.ledgerCurrency.symbol;
  const problem = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The open balances could not be read." : null;
  const run = async () => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!work || posting.isLoading) return;
    setMessage("");
    const result = await post({ ...ledgerAudit.close, companyId: company.id, periodId: month.id, domainEntitiesFinanceLedgerPostFinanceRevaluationRequest: { requestId, toPost: work.toPost } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); void query.refetch(); return; }
    toast.success("Open balances stand at the closing rate"); onClose();
  };
  const missing = work?.lines.some((line) => line.rate === null) ?? false;
  const word = (amount: number) => `${amount < 0 ? "Loss" : "Gain"} of ${statementAmount(Math.abs(amount), symbol)}`;
  return <Dialog open onOpenChange={(open) => { if (!open && !posting.isLoading) onClose(); }}><DialogContent className="sm:max-w-4xl">
    <DialogHeader><DialogTitle>Other currencies at the closing rate</DialogTitle><DialogDescription>{work ? `What was open on ${ledgerDate(work.asOf)}, in ${currencyName(company.ledgerCurrency)}. The entry is taken back on ${ledgerDate(work.takenBackOn)}, so documents keep their amount.` : "What is open in other currencies on the last day of the month."}</DialogDescription></DialogHeader>
    <DialogBody className="space-y-3">{problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : !work ? <div role="status" aria-label="Loading open balances"><Skeleton className="h-32 w-full" /></div> : <>
      {work.lines.length ? <RevaluationTable work={work} symbol={symbol} /> : <p className="text-sm text-muted-foreground">Nothing is open in another currency.</p>}
      <p role="status" className="text-sm">{work.outstanding ? <><span className="font-medium">To post: {word(work.toPost)}.</span>{work.posted ? ` Already posted: ${word(work.posted).toLowerCase()}.` : null}</> : missing ? "This is worked out once every rate is approved." : work.lines.length ? "Everything is posted." : null}</p>
      {work.refusal && (work.outstanding || missing) ? <p className="text-sm text-destructive">{work.refusal}</p> : null}</>}
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}</DialogBody>
    <DialogFooter><Button variant="outline" disabled={posting.isLoading} onClick={onClose}>{work?.outstanding ? "Cancel" : "Close"}</Button>
      {work?.outstanding && permission.allowed ? <Button disabled={posting.isLoading || query.isFetching || Boolean(work.refusal)} onClick={() => void run()}>{posting.isLoading ? <><Spinner />Posting…</> : "Post"}</Button> : null}</DialogFooter>
  </DialogContent></Dialog>;
}
