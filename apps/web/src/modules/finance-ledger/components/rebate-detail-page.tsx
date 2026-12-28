import { useMemo, useState } from "react";
import { CalendarX, FileText, PenLine, ThumbsDown, ThumbsUp } from "lucide-react";
import { useParams, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useRebateQuery } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { dateText, decision, ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, localDay, needsAnother, type LedgerCompany } from "../lib/ledger";
import { agreementStatus, rebateDay, rebateParts, rebateSchema, type Rebate } from "../lib/rebates";
import { PreviewBadge, ProblemNote, StatusBadge } from "./ledger-frame";
import { RebateChanges, RebateClaims, RebatePurchases, type RebateStep } from "./rebate-parts";
import { RebateProgress } from "./rebate-progress";
import { ClaimRebateDialog, CreditRebateDialog, DecideChangeDialog, DecideRebateDialog, DifferRebateDialog, EndRebateDialog, RecordRebateDialog } from "./rebate-step-dialogs";

function Actions({ rebate, onStep }: { rebate: Rebate; onStep: (step: RebateStep) => void }) {
  const me = useCurrentUser(); const waits = rebate.changes.some((change) => change.status === decision.waiting);
  if (rebate.status === decision.waiting) return <>{needsAnother(rebate, me?.id) ? null : <PermissionGuard require={ledgerKeys.approveRebate}><Button size="sm" onClick={() => onStep({ kind: "approve" })}><ThumbsUp />Approve</Button></PermissionGuard>}
    <PermissionGuard require={ledgerKeys.rejectRebate}><Button size="sm" variant="outline" className="text-destructive" onClick={() => onStep({ kind: "reject" })}><ThumbsDown />Reject</Button></PermissionGuard></>;
  if (rebate.status !== decision.approved) return null;
  return <><PermissionGuard require={ledgerKeys.recordRebate}><Button size="sm" disabled={waits} onClick={() => onStep({ kind: "record" })}><PenLine />Record rebate</Button></PermissionGuard>
    <PermissionGuard require={ledgerKeys.claimRebate}><Button size="sm" variant="outline" disabled={waits || rebate.progress.claimable <= 0} onClick={() => onStep({ kind: "claim" })}><FileText />Claim</Button></PermissionGuard>
    {rebate.endedOn ? null : <PermissionGuard require={ledgerKeys.endRebate}><Button size="sm" variant="outline" disabled={waits} onClick={() => onStep({ kind: "end" })}><CalendarX />End early</Button></PermissionGuard>}</>;
}

/** Who prepared, decided and ended it, and what must happen first. */
function History({ rebate }: { rebate: Rebate }) {
  const me = useCurrentUser(); const waiting = rebate.status === decision.waiting;
  return <div className="space-y-1 text-sm text-muted-foreground"><p>Prepared by {rebate.createdBy ?? "somebody"}.{waiting && needsAnother(rebate, me?.id) ? " Another person must approve it." : ""}{waiting ? "" : ` ${rebate.status === decision.approved ? "Approved" : "Rejected"} by ${rebate.decidedBy ?? "somebody"}${rebate.decisionReason ? `: ${rebate.decisionReason}` : "."}`}</p>
    {rebate.endedOn ? <p>Ended early by {rebate.endedBy ?? "somebody"}, last day {ledgerDate(rebate.endedOn)}: {rebate.endReason}</p> : null}
    {rebate.changes.some((change) => change.status === decision.waiting) ? <p role="status" className="text-foreground">A change of the recorded rebate waits for approval. Decide it before the next step.</p> : null}</div>;
}

function RebateDetail({ id, company }: { id: string; company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const asOf = rebateDay(params, company); const part = rebateParts.find((item) => item.part === params.get("part"))?.part ?? "claims";
  const [step, setStep] = useState<RebateStep | null>(null); const done = () => setStep(null);
  const query = useRebateQuery({ ...ledgerAudit.rebates, companyId: company.id, id, asOf }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.data ? rebateSchema.safeParse(query.data) : null, [query.data]);
  const crumbs = [{ label: "Supplier rebates", to: ledgerPath("rebates", company.id) }];
  if (query.isLoading) return <DetailPageSkeleton label="Loading agreement" />;
  if (query.error || !parsed?.success) return <article className="space-y-4"><PageHeader title="Rebate agreement" crumbs={crumbs} /><ProblemNote message={query.error ? apiErrorMessage(query.error) : "The agreement could not be read."} onRetry={() => void query.refetch()} /></article>;
  const rebate = parsed.data; const go = (next: Record<string, string>) => setParams({ company: company.id, asOf, part, ...next }, { replace: true }); const shared = { company, rebate, onClose: done };
  return <article className="min-w-0 space-y-4" aria-busy={query.isFetching}>
    <PageHeader title={rebate.name} crumbs={[...crumbs, { label: rebate.name }]} actions={<Actions rebate={rebate} onStep={setStep} />} />
    <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex min-w-0 flex-wrap items-center gap-2 text-sm"><StatusBadge status={rebate.status} label={agreementStatus({ status: rebate.status, ended: rebate.endedOn !== null })} /><PreviewBadge /><span className="break-words text-muted-foreground">{[rebate.supplier, rebate.reference, company.legalName].filter(Boolean).join(" · ")}</span></div>
      <div className="flex items-center gap-2 text-sm"><span aria-hidden="true">At the end of</span><div className="w-44"><DatePicker id="rebate-as-of" label="At the end of" value={localDay(asOf)} minDate={localDay(company.firstDate)} maxDate={localDay(company.lastDate)} onChange={(day) => { if (day) go({ asOf: dateText(day) }); }} /></div></div></div>
    <History rebate={rebate} />
    <RebateProgress rebate={rebate} />
    {rebate.status === decision.approved ? <section aria-label="Behind the figures" className="space-y-2">
      <div role="group" aria-label="Show" className="flex flex-wrap gap-1">{rebateParts.map((item) => <Button key={item.part} size="sm" variant={item.part === part ? "default" : "outline"} aria-pressed={item.part === part} onClick={() => go({ part: item.part })}>{item.label}</Button>)}</div>
      {part === "claims" ? <RebateClaims company={company} rebate={rebate} onStep={setStep} /> : part === "recorded" ? <RebateChanges company={company} rebate={rebate} onStep={setStep} /> : <RebatePurchases company={company} rebate={rebate} asOf={asOf} />}
    </section> : null}
    {step?.kind === "approve" || step?.kind === "reject" ? <DecideRebateDialog {...shared} approving={step.kind === "approve"} /> : null}
    {step?.kind === "end" ? <EndRebateDialog {...shared} /> : null}{step?.kind === "record" ? <RecordRebateDialog {...shared} /> : null}{step?.kind === "claim" ? <ClaimRebateDialog {...shared} /> : null}
    {step?.kind === "credit" ? <CreditRebateDialog {...shared} claim={step.claim} /> : null}{step?.kind === "differ" ? <DifferRebateDialog {...shared} claim={step.claim} /> : null}
    {step?.kind === "decide" ? <DecideChangeDialog {...shared} change={step.change} approving={step.approving} /> : null}
  </article>;
}

/** One agreement: its terms, how far the purchases are, and every step from recording to the credit note. */
export function RebateDetailPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading agreement" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <RebateDetail key={`${state.company.id}:${id}`} id={id} company={state.company} />;
}
