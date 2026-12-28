import { useState } from "react";
import { FileUp, Plus, Send, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import { useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useApproveBudgetMoveMutation, useApproveBudgetMutation, useApproveForecastMutation, useBudgetQuery, useDiscardBudgetMutation, useDiscardForecastMutation, useRejectBudgetMoveMutation, useRejectBudgetMutation, useRejectForecastMutation, useSubmitBudgetMutation, useSubmitForecastMutation } from "../api/budget-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { useRead } from "../hooks/use-read";
import { budgetKind, budgetSchema, budgetStatus, budgetStepKeys, kindLabel, signed, type Budget } from "../lib/budgets";
import { ledgerAudit, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { BudgetExportButton } from "./budget-export-button";
import { BudgetImportDialog } from "./budget-import-dialog";
import { BudgetLineDialog } from "./budget-line-dialog";
import { BudgetLines } from "./budget-lines";
import { BudgetStatusBadge } from "./budgets-page";
import { PreviewBadge, ProblemNote } from "./ledger-frame";
import { RequestDecision } from "./request-decision";

type Step = "line" | "import" | "submit" | "discard" | "approve" | "reject";

/** Sends or discards a draft, or decides one that waits. Each kind of budget has its own addresses and keys. */
function BudgetStep({ company, budget, step, onClose }: { company: LedgerCompany; budget: Budget; step: Exclude<Step, "line" | "import">; onClose: () => void }) {
  const [submitBudget] = useSubmitBudgetMutation(); const [submitForecast] = useSubmitForecastMutation(); const [discardBudget] = useDiscardBudgetMutation(); const [discardForecast] = useDiscardForecastMutation();
  const [approveBudget] = useApproveBudgetMutation(); const [approveForecast] = useApproveForecastMutation(); const [approveMove] = useApproveBudgetMoveMutation();
  const [rejectBudget] = useRejectBudgetMutation(); const [rejectForecast] = useRejectForecastMutation(); const [rejectMove] = useRejectBudgetMoveMutation();
  const base = { ...ledgerAudit.budgets, companyId: company.id, id: budget.id }; const keys = budgetStepKeys(budget.kind); const forecast = budget.kind === budgetKind.forecast; const move = budget.kind === budgetKind.transfer;
  if (step === "approve" || step === "reject") return <RequestDecision title={`${budget.name} ${budget.year}, version ${budget.number}`} posts={false} approving={step === "approve"} approveKey={keys.approve} rejectKey={keys.reject} onClose={onClose}
    detail={forecast ? "It becomes the forecast that stands beside the budget. It cannot change afterwards." : move ? "The move is made on the budget that counts now, and becomes its next version." : `Costs ${signed(budget.costs, company.ledgerCurrency.symbol)}, income ${signed(budget.income, company.ledgerCurrency.symbol)}. It becomes the budget that counts and cannot change afterwards.`}
    approve={() => forecast ? approveForecast(base) : move ? approveMove(base) : approveBudget(base)}
    reject={(reason) => { const request = { ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }; return forecast ? rejectForecast(request) : move ? rejectMove(request) : rejectBudget(request); }} />;
  const sending = step === "submit"; const key = sending ? keys.submit : keys.edit; const request = { ...base, domainEntitiesFinanceLedgerFinanceBudgetVersionRequest: { version: budget.version } };
  if (!key) return null;
  return <ConfirmActionDialog title={sending ? "Send this draft for approval?" : "Discard this draft?"} description={sending ? "Its lines cannot change after this. Another person approves it." : "It takes no more changes. It stays on record."} confirmLabel={sending ? "Send" : "Discard"} busyLabel={sending ? "Sending…" : "Discarding…"}
    destructive={!sending} require={key} onClose={onClose} onConfirm={async () => {
      const result = sending ? forecast ? await submitForecast(request) : await submitBudget(request) : forecast ? await discardForecast(request) : await discardBudget(request);
      if ("error" in result) return apiErrorMessage(result.error);
      toast.success(sending ? "Sent for approval" : "Draft discarded"); return null;
    }} />;
}

function Actions({ company, budget, onStep }: { company: LedgerCompany; budget: Budget; onStep: (step: Step) => void }) {
  const keys = budgetStepKeys(budget.kind); const draft = budget.status === budgetStatus.draft; const waits = budget.status === budgetStatus.waiting;
  return <><BudgetExportButton company={company} id={budget.id} />
    {draft && budget.kind !== budgetKind.forecast ? <PermissionGuard require={ledgerKeys.importBudget}><Button size="sm" variant="outline" onClick={() => onStep("import")}><FileUp />Load sheet</Button></PermissionGuard> : null}
    {draft && keys.edit ? <PermissionGuard require={keys.edit}><Button size="sm" variant="outline" onClick={() => onStep("discard")}><Trash2 />Discard</Button><Button size="sm" variant="outline" onClick={() => onStep("line")}><Plus />Add line</Button></PermissionGuard> : null}
    {draft && keys.submit && budget.lines.length ? <PermissionGuard require={keys.submit}><Button size="sm" onClick={() => onStep("submit")}><Send />Send for approval</Button></PermissionGuard> : null}
    {waits ? <PermissionGuard require={keys.reject}><Button size="sm" variant="outline" onClick={() => onStep("reject")}><ThumbsDown />Reject</Button></PermissionGuard> : null}
    {waits && !budget.ownWork ? <PermissionGuard require={keys.approve}><Button size="sm" onClick={() => onStep("approve")}><ThumbsUp />Approve</Button></PermissionGuard> : null}</>;
}

function Details({ company, budget }: { company: LedgerCompany; budget: Budget }) {
  const symbol = company.ledgerCurrency.symbol; const by = (person: string | null, at: string | null) => at ? [person, formatDateTime(at)].filter(Boolean).join(", ") : person;
  const rows: [string, string | null][] = [["Kind", kindLabel(budget.kind)], ["Income", budget.kind === budgetKind.transfer && !budget.lines.length ? null : signed(budget.income, symbol)], ["Costs", budget.kind === budgetKind.transfer && !budget.lines.length ? null : signed(budget.costs, symbol)],
    ["Follows", budget.basedOn ? `Version ${budget.basedOn.number}, ${budget.basedOn.name ?? ""}` : null], ["Months from the books", budget.kind === budgetKind.forecast ? String(budget.actualMonths) : null], ["Prepared", by(budget.createdBy, budget.createdAt)], ["Sent by", budget.submittedBy],
    ["Decided", budget.decidedAt ? by(budget.decidedBy, budget.decidedAt) : null], ["Reason", budget.reason], ["Reason of the decision", budget.decisionReason]];
  return <dl className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">{rows.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm break-words tabular-nums">{value}</dd></div>)}</dl>;
}

function BudgetDetail({ company, id }: { company: LedgerCompany; id: string }) {
  const [step, setStep] = useState<Step | null>(null); const close = () => setStep(null);
  const query = useBudgetQuery({ ...ledgerAudit.budgets, companyId: company.id, id }, { refetchOnMountOrArgChange: true });
  const { data: budget, problem } = useRead(query, budgetSchema, "The budget could not be read."); const crumbs = [{ label: "Budgets", to: ledgerPath("budgets", company.id) }];
  if (problem) return <article className="space-y-4"><PageHeader title="Budget" crumbs={crumbs} /><ProblemNote message={problem} onRetry={() => void query.refetch()} /></article>;
  if (!budget) return <DetailPageSkeleton label="Loading budget" />;
  const title = `${budget.name} ${budget.name.includes(String(budget.year)) ? "" : budget.year}`.trim();
  return <article className="min-w-0 space-y-4">
    <PageHeader title={title} crumbs={[...crumbs, { label: `Version ${budget.number}` }]} actions={<Actions company={company} budget={budget} onStep={setStep} />} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><BudgetStatusBadge budget={budget} /><PreviewBadge /><span className="text-muted-foreground">{company.legalName}</span>
      {budget.status === budgetStatus.waiting && budget.ownWork ? <span className="text-muted-foreground">You worked on it, so another person must approve it.</span> : null}</div>
    <Details company={company} budget={budget} />
    {budget.moves.length ? <section aria-label="What moves" className="space-y-1 rounded-lg border bg-card p-4 text-sm"><h2 className="font-medium">What moves</h2>{budget.moves.map((move) => <p key={`${move.from}|${move.to}`}>{signed(move.total, company.ledgerCurrency.symbol)} from {move.from} to {move.to}</p>)}</section> : null}
    <BudgetLines company={company} budget={budget} />
    {step === "line" ? <BudgetLineDialog company={company} budget={budget} line={null} onClose={close} /> : step === "import" ? <BudgetImportDialog company={company} budget={budget} onClose={close} /> : step ? <BudgetStep company={company} budget={budget} step={step} onClose={close} /> : null}
  </article>;
}

/** One version of a budget, a move of budget or a forecast. */
export function BudgetDetailPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading budget" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <BudgetDetail key={id} company={state.company} id={id} />;
}
