import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useApproveExpenseSettingsMutation, useRejectExpenseSettingsMutation } from "../api/ledger-api";
import type { CashBox, ExpenseType } from "../lib/expenses";
import type { RulesChange } from "../lib/expense-rules";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { ChangeList } from "./rules-change";

/** The change that waits for another person, with what it alters. */
export function RulesWaiting({ company, change, types, boxes }: { company: LedgerCompany; change: RulesChange; types: readonly ExpenseType[]; boxes: readonly CashBox[] }) {
  const me = useCurrentUser(); const [step, setStep] = useState<"approve" | "reject" | null>(null); const own = change.createdById === me?.id;
  const [approve] = useApproveExpenseSettingsMutation(); const [reject] = useRejectExpenseSettingsMutation(); const ask = { ...ledgerAudit.expenseSetup, companyId: company.id, id: change.id }; const close = () => setStep(null);
  return <section aria-label="Change waiting for approval" className="space-y-3 rounded-lg border bg-card p-4">
    <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-sm font-medium">A change waits for approval</h2><p className="text-sm text-muted-foreground">Asked for by {change.createdBy ?? "somebody"}, to count from {ledgerDate(change.fromDate)}.{change.reason ? ` ${change.reason}` : ""}</p></div>
      <div className="flex gap-2"><PermissionGuard require={ledgerKeys.rejectExpenseRules}><Button size="sm" variant="outline" onClick={() => setStep("reject")}>Reject</Button></PermissionGuard>
        {own ? null : <PermissionGuard require={ledgerKeys.approveExpenseRules}><Button size="sm" onClick={() => setStep("approve")}>Approve</Button></PermissionGuard>}</div></div>
    <ChangeList company={company} change={change} types={types} boxes={boxes} />
    <p className="text-xs text-muted-foreground">{own ? "You asked for this, so another person must approve it. " : ""}The rules can be changed again once this is decided.</p>
    {step === "approve" ? <ConfirmActionDialog title="Approve these rules?" description={`They count from ${ledgerDate(change.fromDate)}, or from today if that day has passed. What was sent for approval before keeps the rules of its own day.`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveExpenseRules} onClose={close} onConfirm={async () => {
      const result = await approve(ask); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Rules approved"); return null;
    }} /> : null}
    {step === "reject" ? <ReasonDialog title="Reject this change?" description="The rules stay as they are." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectExpenseRules} onClose={close} onConfirm={async (reason) => {
      const result = await reject({ ...ask, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Change rejected"); return null;
    }} /> : null}
  </section>;
}
