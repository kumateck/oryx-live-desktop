import { useMemo, useState } from "react";
import { FileCheck2, FileDown, Send, ThumbsDown, ThumbsUp, Undo2, Landmark, XCircle } from "lucide-react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { useAccess } from "@/shared/auth/use-access";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { formatMoney } from "@/shared/procurement/price";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { usePaymentRunQuery, useRejectPaymentRunMutation } from "../api/bank-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { cheque, methodLabel } from "../lib/bank";
import { decision, entryPath, ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { paymentStatus, paymentStatusLabel, runName, runSchema, runStatusLabel, withStatus, type Payment, type PaymentRun } from "../lib/payments";
import { PreviewBadge, ProblemNote, StatusBadge } from "./ledger-frame";
import { rightCell, rightHead, twoLines } from "./paged-table";
import { NotPaidDialog, PaidDialog, ReturnedPaymentDialog } from "./payment-result-dialogs";
import { ApproveRunDialog, CheckFileDialog, PaymentFileDialog, SendPaymentsDialog } from "./payment-run-dialogs";

type Step = { step: "approve" | "reject" | "file" | "check" } | { step: "send" | "paid"; payments: Payment[] } | { step: "failed" | "returned"; payment: Payment };
const column = dataTableColumns<Payment>();
const badge = (status: number) => status === paymentStatus.paid || status === paymentStatus.approved ? decision.approved : status === paymentStatus.notPaid || status === paymentStatus.returned ? decision.rejected : decision.waiting;

function PaymentsTable({ company, run, selected, onSelect, onStep }: { company: LedgerCompany; run: PaymentRun; selected: ReadonlySet<string>; onSelect: (selected: Set<string>) => void; onStep: (step: Step) => void }) {
  const { has } = useAccess(); const entries = has(ledgerKeys.viewEntries);
  const columns = useMemo(() => { const entry = (id: string | null, text: string) => id && entries ? <Link className="underline" to={entryPath(id, company.id)}>{text}</Link> : text; return column.columns([
    column.accessor("party", { header: "To", size: 210, cell: ({ row: { original: line } }) => <div className="whitespace-normal break-words"><div className="font-medium">{line.party}</div><div className="text-xs text-muted-foreground">{[line.number, line.paidTo].filter(Boolean).join(" · ")}</div>{line.warning ? <div className="text-xs text-destructive">{line.warning}</div> : null}</div> }),
    column.display({ id: "bills", header: "For", size: 220, cell: ({ row: { original: line } }) => <div className="whitespace-normal break-words text-sm">{line.items.map((item) => <div key={item.id}>{item.document ?? item.description} <span className="text-xs text-muted-foreground">{formatMoney(item.amount, line.currency.symbol)}{item.dueDate ? `, due ${ledgerDate(item.dueDate)}` : ""}</span></div>)}</div> }),
    column.accessor("amount", { header: rightHead("Amount"), size: 130, cell: ({ row: { original: line } }) => rightCell(<><div>{formatMoney(line.amount, line.currency.symbol)}</div>{line.bankAmount !== null && line.currency.id !== run.bankCurrency.id ? <div className="text-xs text-muted-foreground">{formatMoney(line.bankAmount, run.bankCurrency.symbol)} left the account</div> : null}</>) }),
    column.accessor("status", { header: "Status", size: 225, cell: ({ row: { original: line } }) => <div className="whitespace-normal break-words"><StatusBadge status={badge(line.status)} label={paymentStatusLabel(line.status)} /><div className="text-xs text-muted-foreground">
      {line.paidOn ? <div>{entry(line.paidEntryId, `Paid on ${ledgerDate(line.paidOn)}`)}{line.bankReference ? `, ${line.bankReference}` : ""}</div> : line.bankReference ? <div>{line.bankReference}</div> : null}{line.returnedOn ? <div>{entry(line.returnedEntryId, `Back on ${ledgerDate(line.returnedOn)}`)}</div> : null}{line.endReason ? <div>{line.endReason}</div> : null}</div></div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: line } }) => <TableMenu label={`Actions for ${line.number}`} items={[
      ...(line.status === paymentStatus.sent ? [{ id: "paid", label: "The bank paid it", icon: Landmark, require: ledgerKeys.confirmPayment, onSelect: () => onStep({ step: "paid", payments: [line] }) }] : []),
      ...(line.status === paymentStatus.sent || line.status === paymentStatus.approved ? [{ id: "failed", label: "It was not paid", icon: XCircle, destructive: true, require: ledgerKeys.failPayment, onSelect: () => onStep({ step: "failed", payment: line }) }] : []),
      ...(line.status === paymentStatus.paid ? [{ id: "returned", label: "The money came back", icon: Undo2, destructive: true, require: ledgerKeys.returnPayment, onSelect: () => onStep({ step: "returned", payment: line }) }] : []),
    ]} /> }),
  ]); }, [company.id, entries, onStep, run.bankCurrency]);
  const open = run.lines.some((line) => line.status === paymentStatus.approved || line.status === paymentStatus.sent);
  return <ClientDataTable label="Payments" columns={columns} rows={run.lines} getRowId={(row) => row.id} emptyTitle="No payments" {...(open ? { selection: { selected, onChange: onSelect, isSelectable: (line: Payment) => line.status === paymentStatus.approved || line.status === paymentStatus.sent } } : {})} />;
}

function RunSteps({ run, chosen, onStep }: { run: PaymentRun; chosen: Payment[]; onStep: (step: Step) => void }) {
  const me = useCurrentUser(); const waiting = run.status === decision.waiting; const mine = run.createdById === me?.id; const byCheque = run.method === cheque;
  // Ticked payments, or all of that kind when none is ticked.
  const pick = (status: number) => chosen.length ? chosen.filter((line) => line.status === status) : withStatus(run, status); const ready = pick(paymentStatus.approved); const sent = pick(paymentStatus.sent);
  // The bank takes a payment in another currency at its own amount, so each of those is recorded alone, from its own menu.
  const own = sent.filter((line) => line.currency.id === run.bankCurrency.id); const paid = own.length || sent.length > 1 ? own : sent;
  return <>
    {waiting && !mine ? <PermissionGuard require={ledgerKeys.approvePayments}><Button size="sm" onClick={() => onStep({ step: "approve" })}><ThumbsUp />Approve</Button></PermissionGuard> : null}
    {waiting ? <PermissionGuard require={ledgerKeys.rejectPayments}><Button size="sm" variant="outline" className="text-destructive" onClick={() => onStep({ step: "reject" })}><ThumbsDown />Reject</Button></PermissionGuard> : null}
    {!byCheque && (run.fileFormat !== null || withStatus(run, paymentStatus.approved).length) && run.status === decision.approved ? <PermissionGuard require={ledgerKeys.exportPaymentFile}><Button size="sm" variant={run.fileFormat === null ? "default" : "outline"} onClick={() => onStep({ step: "file" })}><FileDown />{run.fileFormat === null ? "Make the payment file" : "Download the file again"}</Button></PermissionGuard> : null}
    {run.fileFormat !== null ? <PermissionGuard require={ledgerKeys.exportPaymentFile}><Button size="sm" variant="outline" onClick={() => onStep({ step: "check" })}><FileCheck2 />Check a file</Button></PermissionGuard> : null}
    {ready.length ? <PermissionGuard require={ledgerKeys.sendPayment}><Button size="sm" variant={byCheque ? "default" : "outline"} onClick={() => onStep({ step: "send", payments: ready })}><Send />{byCheque ? "Record the cheques" : "Sent without a file"}</Button></PermissionGuard> : null}
    {paid.length ? <PermissionGuard require={ledgerKeys.confirmPayment}><Button size="sm" onClick={() => onStep({ step: "paid", payments: paid })}><Landmark />The bank paid {paid.length < sent.length ? `the ${paid.length} in ${run.bankCurrency.symbol ?? run.bankCurrency.name}` : paid.length === 1 ? "it" : `these ${paid.length}`}</Button></PermissionGuard> : null}</>;
}

function RunDetail({ id, company }: { id: string; company: LedgerCompany }) {
  const me = useCurrentUser(); const [step, setStep] = useState<Step | null>(null); const [selected, setSelected] = useState<Set<string>>(new Set()); const [reject] = useRejectPaymentRunMutation();
  const query = usePaymentRunQuery({ ...ledgerAudit.payments, companyId: company.id, id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? runSchema.safeParse(query.currentData) : null, [query.currentData]);
  const crumbs = [{ label: "Payments", to: ledgerPath("payments", company.id) }];
  if (query.isLoading || (query.isFetching && !query.currentData)) return <DetailPageSkeleton label="Loading payments" />;
  if (query.error || !parsed?.success) return <article className="space-y-4"><PageHeader title="Payments" crumbs={crumbs} /><ProblemNote message={query.error ? apiErrorMessage(query.error) : "The payments could not be read."} onRetry={() => void query.refetch()} /></article>;
  const run = parsed.data; const title = runName(run); const close = () => { setStep(null); setSelected(new Set()); };
  return <article className="page-fill">
    <PageHeader title={title} crumbs={[...crumbs, { label: title }]} actions={<RunSteps run={run} chosen={run.lines.filter((line) => selected.has(line.id))} onStep={setStep} />} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><StatusBadge status={run.status} label={runStatusLabel(run)} /><PreviewBadge /><span className="text-muted-foreground">{methodLabel(run.method)} from {run.bankAccount}, to pay on {ledgerDate(run.payDate)} · {run.totals.map((total) => formatMoney(total.amount, total.currency.symbol)).join(" and ")}</span></div>
    <div className="text-sm text-muted-foreground"><p>Prepared by {run.createdBy ?? "–"} on {formatDateTime(run.createdAt)}.{run.decidedAt ? ` ${run.status === decision.approved ? "Approved" : "Rejected"} by ${run.decidedBy ?? "–"} on ${formatDateTime(run.decidedAt)}${run.decisionReason ? `: ${run.decisionReason}` : ""}.` : run.createdById === me?.id ? " Another person must approve it." : ""}</p>
      {run.fileMadeAt ? <p>Payment file made by {run.fileMadeBy ?? "–"} on {formatDateTime(run.fileMadeAt)}{run.fileHash ? `, fingerprint ${run.fileHash.slice(0, 12)}` : ""}.</p> : null}</div>
    <PaymentsTable company={company} run={run} selected={selected} onSelect={setSelected} onStep={setStep} />
    {step?.step === "approve" ? <ApproveRunDialog company={company} run={run} onClose={close} /> : step?.step === "file" ? <PaymentFileDialog company={company} run={run} onClose={close} /> : step?.step === "check" ? <CheckFileDialog company={company} run={run} onClose={close} />
      : step?.step === "send" ? <SendPaymentsDialog company={company} run={run} payments={step.payments} onClose={close} /> : step?.step === "paid" ? <PaidDialog company={company} run={run} payments={step.payments} onClose={close} />
        : step?.step === "failed" ? <NotPaidDialog company={company} payment={step.payment} onClose={close} /> : step?.step === "returned" ? <ReturnedPaymentDialog company={company} payment={step.payment} onClose={close} />
          : step?.step === "reject" ? <ReasonDialog title={`Reject ${title}?`} description="Nothing is paid, and the bills can be chosen again." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectPayments} onClose={close}
            onConfirm={async (reason) => { const result = await reject({ ...ledgerAudit.payments, companyId: company.id, id: run.id, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Payments rejected"); return null; }} /> : null}
  </article>;
}

export function PaymentRunPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading payments" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <RunDetail key={id} id={id} company={state.company} />;
}
