import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, ThumbsDown, ThumbsUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useApproveSmallestGroupMutation, useAskSmallestGroupMutation, useRejectSmallestGroupMutation } from "../api/ledger-api";
import { decision, ledgerAudit, ledgerKeys, rateStatusLabel, type LedgerCompany } from "../lib/ledger";
import { groupFormSchema, type GroupChange, type GroupFormValues, type PayrollSetup } from "../lib/payroll";
import { StatusBadge } from "./ledger-frame";

const fields: readonly WizardField<GroupFormValues>[] = [{ type: InputTypes.NUMBER, name: "people", label: "Fewest people", min: 3, max: 100, step: 1, required: true, description: "Of two people, each could work out the pay of the other, so the lowest is 3." }, { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true }];

function AskDialog({ company, now, onClose }: { company: LedgerCompany; now: number; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editPayrollPrivacy); const [ask, asking] = useAskSmallestGroupMutation(); const [message, setMessage] = useState("");
  const form = useForm<GroupFormValues>({ resolver: zodResolver(groupFormSchema), defaultValues: { people: now, reason: "" } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await ask({ ...ledgerAudit.payrollSetup, companyId: company.id, domainEntitiesFinanceLedgerChangeFinancePayrollPrivacyRequest: { smallestGroup: values.people, reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Change sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Change the smallest group" description="It protects the pay of each person, so another person must approve it. It counts from the approval." form={form} fields={fields} columns="" submitLabel="Send for approval" busy={asking.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function DecideDialog({ company, change, approving, onClose }: { company: LedgerCompany; change: GroupChange; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveSmallestGroupMutation(); const [reject] = useRejectSmallestGroupMutation(); const base = { ...ledgerAudit.payrollSetup, companyId: company.id, id: change.id };
  if (approving) return <ConfirmActionDialog title={`Change the smallest group from ${change.oldPeople} to ${change.people}?`} description={`Reason: ${change.reason}. Payrolls brought in from now on follow it.`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approvePayrollPrivacy} onClose={onClose} onConfirm={async () => {
    const result = await approve({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: {} }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Change approved"); return null;
  }} />;
  return <ReasonDialog title="Reject this change?" description={`The smallest group stays at ${change.oldPeople}.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectPayrollPrivacy} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Change rejected"); return null;
  }} />;
}

/** The fewest people a figure may stand for, with every change of it. */
export function SmallestGroup({ company, setup }: { company: LedgerCompany; setup: PayrollSetup }) {
  const me = useCurrentUser(); const [asking, setAsking] = useState(false); const [deciding, setDeciding] = useState<boolean | null>(null);
  const waiting = setup.groupChanges.find((item) => item.status === decision.waiting);
  return <section aria-label="Protecting the pay of each person" className="min-w-0 space-y-3 rounded-lg border bg-card p-4">
    <header className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h2 className="font-medium">Protecting the pay of each person</h2>
      <p className="text-sm text-muted-foreground">No cost of a department or pay item stands for fewer than <strong className="text-foreground">{setup.smallestGroup} people</strong>. Smaller groups are joined with others.</p></div>
      {waiting ? null : <PermissionGuard require={ledgerKeys.editPayrollPrivacy}><Button size="sm" variant="outline" onClick={() => setAsking(true)}><Pencil />Change</Button></PermissionGuard>}</header>
    {setup.groupChanges.length ? <ul aria-label="Changes of the smallest group" className="divide-y rounded-lg border">{setup.groupChanges.map((change) => <li key={change.id} className="flex flex-wrap items-start justify-between gap-3 p-3 text-sm">
      <div className="min-w-0 flex-1 break-words"><p className="font-medium">From {change.oldPeople} to {change.people} people</p><p>{change.reason}</p>
        <p className="text-xs text-muted-foreground">Asked by {change.createdBy ?? "–"} on {formatDateTime(change.createdAt)}{change.decidedAt ? `. Decided by ${change.decidedBy ?? "–"} on ${formatDateTime(change.decidedAt)}${change.decisionReason ? `: ${change.decisionReason}` : ""}` : ""}</p>
        {change.status === decision.waiting && change.createdById === me?.id ? <p className="text-xs text-muted-foreground">Another person must approve it.</p> : null}</div>
      <div className="flex flex-wrap items-center gap-2"><StatusBadge status={change.status} label={rateStatusLabel(change.status)} />
        {change.status === decision.waiting ? <>{change.createdById === me?.id ? null : <PermissionGuard require={ledgerKeys.approvePayrollPrivacy}><Button size="sm" onClick={() => setDeciding(true)}><ThumbsUp />Approve</Button></PermissionGuard>}
          <PermissionGuard require={ledgerKeys.rejectPayrollPrivacy}><Button size="sm" variant="outline" className="text-destructive" onClick={() => setDeciding(false)}><ThumbsDown />Reject</Button></PermissionGuard></> : null}</div></li>)}</ul> : null}
    {asking ? <AskDialog company={company} now={setup.smallestGroup} onClose={() => setAsking(false)} /> : null}
    {waiting && deciding !== null ? <DecideDialog company={company} change={waiting} approving={deciding} onClose={() => setDeciding(null)} /> : null}
  </section>;
}
