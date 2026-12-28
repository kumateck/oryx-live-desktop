import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useApproveIncomeTaxMutation, useRejectIncomeTaxMutation } from "../api/ledger-api";
import { useIncomeTax } from "../hooks/use-income-tax";
import { entriesAccess } from "../lib/access";
import { decision, entryPath, ledgerAudit, ledgerDate, ledgerKeys, rateStatusLabel, type LedgerCompany } from "../lib/ledger";
import { incomeTaxKindLabel, taxPath, type IncomeTaxPaper } from "../lib/tax";
import { IncomeTaxResult } from "./income-tax-result";
import { LedgerFrame, ProblemNote, StatusBadge } from "./ledger-frame";
import { TaxNotice } from "./tax-notice";

function Decide({ company, paper, approving, onClose }: { company: LedgerCompany; paper: IncomeTaxPaper; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveIncomeTaxMutation(); const [reject] = useRejectIncomeTaxMutation(); const base = { ...ledgerAudit.incomeTax, companyId: company.id, id: paper.id };
  if (approving) return <ConfirmActionDialog title="Approve this calculation?" description={paper.kind === 1 ? "Its entry is posted straight away. A later calculation posts only what changed." : "The instalments of the year follow this estimate. Nothing is posted."} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveIncomeTax} onClose={onClose} onConfirm={async () => {
    const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error); toast.success("Calculation approved"); return null;
  }} />;
  return <ReasonDialog title="Reject this calculation?" description="Another one can then be prepared." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectIncomeTax} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Calculation rejected"); return null;
  }} />;
}

function Detail({ company, id }: { company: LedgerCompany; id: string }) {
  const me = useCurrentUser(); const list = useIncomeTax(company); const [deciding, setDeciding] = useState<"approve" | "reject" | null>(null); const paper = list.papers.find((item) => item.id === id);
  if (list.error) return <ProblemNote message={list.error} onRetry={list.refetch} />;
  if (list.loading) return <div role="status" aria-label="Loading the calculation"><Skeleton className="h-64 w-full" /></div>;
  if (!paper) return <ProblemNote message="This calculation was not found." />;
  const waiting = paper.status === decision.waiting; const mine = paper.createdById === me?.id; const missing = paper.accountsWithoutLabel;
  return <div className="min-h-0 flex-1 space-y-4 overflow-y-auto"><TaxNotice company={company} />
    <div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><h2 className="text-base font-semibold">{incomeTaxKindLabel(paper.kind)}, {ledgerDate(paper.fromDate)} to {ledgerDate(paper.toDate)}</h2>
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><StatusBadge status={paper.status} label={rateStatusLabel(paper.status)} /><span>Prepared by {paper.createdBy ?? "somebody"}{paper.decidedBy ? `, decided by ${paper.decidedBy}` : ""}.{waiting && mine ? " Another person must approve it." : ""}{paper.decisionReason ? ` ${paper.decisionReason}` : ""}</span>
        {paper.entry ? <PermissionGuard require={entriesAccess}><Link className="underline" to={entryPath(paper.entry.id, company.id)}>{paper.entry.number ? `Entry ${paper.entry.number}` : "Open entry"}</Link></PermissionGuard> : null}</div></div>
      {waiting ? <div className="flex gap-2"><PermissionGuard require={ledgerKeys.rejectIncomeTax}><Button size="sm" variant="outline" onClick={() => setDeciding("reject")}><ThumbsDown />Reject</Button></PermissionGuard>{mine ? null : <PermissionGuard require={ledgerKeys.approveIncomeTax}><Button size="sm" onClick={() => setDeciding("approve")}><ThumbsUp />Approve</Button></PermissionGuard>}</div> : null}</div>
    {paper.outOfDate ? <p role="alert" className="text-sm text-destructive">The books changed since this was prepared. {waiting ? "Reject it and prepare it again." : "Prepare another calculation to post the difference."}</p> : null}
    {missing.length ? <p role="status" className="text-sm text-amber-700 dark:text-amber-400">Decide how tax treats {missing.length === 1 ? "this account" : "these accounts"} first: {missing.join(", ")}. <Link className="underline" to={`${taxPath("income-tax", company.id)}&view=accounts`}>Open accounts for tax</Link></p> : null}
    <IncomeTaxResult paper={paper} symbol={company.ledgerCurrency.symbol} taxSymbol={company.taxCurrency?.symbol ?? null} />{deciding ? <Decide company={company} paper={paper} approving={deciding === "approve"} onClose={() => setDeciding(null)} /> : null}</div>;
}

export function IncomeTaxDetailPage() {
  const { id = "" } = useParams();
  return <LedgerFrame title="Income tax calculation" description="How the income tax follows from the profit in the books.">{(company) => <Detail key={company.id} company={company} id={id} />}</LedgerFrame>;
}
