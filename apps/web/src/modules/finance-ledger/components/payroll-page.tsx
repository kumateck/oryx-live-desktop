import { useMemo, useState } from "react";
import { FileUp, ThumbsDown, ThumbsUp, TriangleAlert } from "lucide-react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useApprovePayrollMutation, usePayrollQuery, useRejectPayrollMutation } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { entriesAccess } from "../lib/access";
import { decision, entryPath, ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { onItsWay, payrollKind, payrollKindLabel, payrollPath, payrollSchema, payrollStatus, payrollStatusLabel, type Payroll } from "../lib/payroll";
import { PreviewBadge, ProblemNote, StatusBadge } from "./ledger-frame";
import { PayrollSheetDialog } from "./payroll-sheet-dialog";
import { PayrollTotals } from "./payroll-totals";

type Step = "approve" | "reject" | "correct";

function PayrollStep({ step, payroll, company, onClose }: { step: Step; payroll: Payroll; company: LedgerCompany; onClose: () => void }) {
  const [approve] = useApprovePayrollMutation(); const [reject] = useRejectPayrollMutation();
  const base = { ...ledgerAudit.payroll, companyId: company.id, id: payroll.id };
  if (step === "correct") return <PayrollSheetDialog company={company} corrects={payroll} onClose={onClose} />;
  if (step === "approve") return <ConfirmActionDialog title={`Approve payroll ${payroll.reference}?`} description="ORYX then posts it on the last day of its period. A posted payroll never changes; a mistake is corrected or its entry is reversed." confirmLabel="Approve" busyLabel="Approving…" destructive={false}
    require={ledgerKeys.approvePayroll} onClose={onClose} onConfirm={async () => {
      const result = await approve({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: {} }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Payroll approved. ORYX is posting it."); return null;
    }} />;
  return <ReasonDialog title={`Reject payroll ${payroll.reference}?`} description="It changes no balance. The right payroll can then be brought in." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectPayroll} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Payroll rejected"); return null;
  }} />;
}

/** Who did what, and where it is in the books. */
function Trail({ payroll, company, mine }: { payroll: Payroll; company: LedgerCompany; mine: boolean }) {
  const { allows } = useAccess();
  const entry = (link: { id: string; number: number | null }) => { const name = link.number ? `entry ${link.number}` : "an entry awaiting approval"; return allows(entriesAccess) ? <Link className="underline" to={entryPath(link.id, company.id)}>{name}</Link> : name; };
  return <div className="space-y-1 text-sm text-muted-foreground">
    <p>Brought in by {payroll.createdBy ?? "–"} on {formatDateTime(payroll.createdAt)} {payroll.source === 0 ? "from ORYX payroll" : "from a sheet of totals"}.</p>
    {payroll.decidedAt ? <p>{payroll.status === payrollStatus.rejected ? "Rejected" : "Approved"} by {payroll.decidedBy ?? "–"} on {formatDateTime(payroll.decidedAt)}{payroll.decisionReason ? `: ${payroll.decisionReason}` : ""}</p> : null}
    {payroll.status === payrollStatus.waiting && mine ? <p>You brought this payroll in, so another person must approve it.</p> : null}
    {payroll.correctsId ? <p>Corrects <Link className="underline" to={payrollPath(payroll.correctsId, company.id)}>payroll {payroll.correctsReference}</Link>.</p> : null}
    {payroll.entry ? <p>Posted as {entry(payroll.entry)}.</p> : payroll.waitReason ? <p>Not posted yet: {payroll.waitReason}</p> : null}
    {payroll.reversedBy ? <p>{payroll.reversedBy.status === decision.approved ? "Reversed by" : "A reversal is waiting:"} {entry(payroll.reversedBy)}.</p> : null}</div>;
}

function PayrollDetail({ id, company }: { id: string; company: LedgerCompany }) {
  const me = useCurrentUser(); const [step, setStep] = useState<Step | null>(null); const [posting, setPosting] = useState(false);
  const query = usePayrollQuery({ ...ledgerAudit.payroll, companyId: company.id, id }, { refetchOnMountOrArgChange: true, pollingInterval: posting ? 3000 : 0, skipPollingIfUnfocused: true });
  const parsed = useMemo(() => query.currentData ? payrollSchema.safeParse(query.currentData) : null, [query.currentData]);
  const moving = Boolean(parsed?.success && onItsWay(parsed.data));
  if (moving !== posting) setPosting(moving);
  const crumbs = [{ label: "Payroll entries", to: ledgerPath("payroll", company.id) }];
  if (query.isLoading || (query.isFetching && !query.currentData)) return <DetailPageSkeleton label="Loading payroll" />;
  if (query.error || !parsed?.success) return <article className="space-y-4"><PageHeader title="Payroll" crumbs={crumbs} /><ProblemNote message={query.error ? apiErrorMessage(query.error) : "The payroll could not be read."} onRetry={() => void query.refetch()} /></article>;
  const payroll = parsed.data; const waiting = payroll.status === payrollStatus.waiting; const mine = payroll.createdById === me?.id; const title = `Payroll ${payroll.reference}`;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={title} crumbs={[...crumbs, { label: payroll.reference }]} actions={<>
      {waiting && !mine ? <PermissionGuard require={ledgerKeys.approvePayroll}><Button size="sm" onClick={() => setStep("approve")}><ThumbsUp />Approve</Button></PermissionGuard> : null}
      {waiting ? <PermissionGuard require={ledgerKeys.rejectPayroll}><Button size="sm" variant="outline" className="text-destructive" onClick={() => setStep("reject")}><ThumbsDown />Reject</Button></PermissionGuard> : null}
      {payroll.status === payrollStatus.approved && !payroll.reversedBy ? <PermissionGuard require={ledgerKeys.uploadPayrollSheet}><Button size="sm" variant="outline" onClick={() => setStep("correct")}><FileUp />Upload a correction</Button></PermissionGuard> : null}</>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><StatusBadge status={payroll.status} label={payrollStatusLabel(payroll)} /><PreviewBadge /><span className="break-words text-muted-foreground">{payroll.staffGroup}{payroll.kind === payrollKind.regular ? "" : ` · ${payrollKindLabel(payroll.kind)}`} · {ledgerDate(payroll.periodStart)} to {ledgerDate(payroll.periodEnd)} · staff paid {ledgerDate(payroll.payDate)} · {company.legalName}</span></div>
    {payroll.attention.map((note) => <p key={note} role="alert" className="flex items-start gap-2 rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm"><TriangleAlert className="mt-0.5 size-4 shrink-0" />{note}</p>)}
    <PayrollTotals payroll={payroll} />
    <Trail payroll={payroll} company={company} mine={mine} />
    {step ? <PayrollStep step={step} payroll={payroll} company={company} onClose={() => setStep(null)} /> : null}
  </article>;
}

/** One payroll as totals: what it cost, what was taken off, and who is owed. */
export function PayrollPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading payroll" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <PayrollDetail key={`${state.company.id}:${id}`} id={id} company={state.company} />;
}
