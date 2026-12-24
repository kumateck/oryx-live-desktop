import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useApproveLedgerEntryMutation, useRejectLedgerEntryMutation, useReverseLedgerEntryMutation } from "../api/ledger-api";
import { dateText, dayInBooks, entryPath, ledgerAudit, ledgerKeys, localDay, reversalFormSchema, type LedgerCompany, type LedgerEntry, type ReversalFormValues } from "../lib/ledger";

export type EntryStep = "approve" | "reject" | "reverse";
interface StepProps { entry: LedgerEntry; company: LedgerCompany; onClose: () => void }

function ReverseDialog({ entry, company, onClose }: StepProps) {
  const navigate = useNavigate();
  const permission = usePermissionAction(ledgerKeys.reverseEntry);
  const [reverse, reversing] = useReverseLedgerEntryMutation();
  const [message, setMessage] = useState("");
  const [requestId] = useState(() => crypto.randomUUID());
  const earliest = localDay(entry.date); const today = dayInBooks(company);
  const form = useForm<ReversalFormValues>({ resolver: zodResolver(reversalFormSchema), defaultValues: { date: today < earliest ? earliest : today, reason: "" } });
  const fields: WizardField<ReversalFormValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "Date of the reversal", required: true, minDate: earliest, maxDate: localDay(company.lastDate) },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await reverse({ ...ledgerAudit.entries, companyId: company.id, id: entry.id, domainEntitiesFinanceLedgerReverseFinanceEntryRequest: { requestId, date: dateText(values.date), reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Reversal sent for approval"); onClose();
    if (typeof result.data === "string") void navigate(entryPath(result.data, company.id));
  });
  return <FormDialog allowed={permission.allowed} title={`Reverse entry ${entry.number ?? ""}`} description="Prepares the exact opposite entry. Both stay in the books, and another person approves the reversal." form={form} fields={fields} columns=""
    submitLabel="Send for approval" busy={reversing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** One decision on an entry. */
export function EntryStepDialog({ step, ...props }: StepProps & { step: EntryStep }) {
  const { entry, company, onClose } = props;
  const [approve] = useApproveLedgerEntryMutation(); const [reject] = useRejectLedgerEntryMutation();
  const base = { ...ledgerAudit.entries, companyId: company.id, id: entry.id };
  if (step === "reverse") return <ReverseDialog {...props} />;
  if (step === "approve") return <ConfirmActionDialog title="Approve and post entry?" description="It gets the next number and changes the balances. A posted entry can never be changed or deleted, only reversed." confirmLabel="Approve and post" busyLabel="Posting…"
    destructive={false} require={ledgerKeys.approveEntry} onClose={onClose} onConfirm={async () => {
      const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Entry posted"); return null;
    }} />;
  return <ReasonDialog title="Reject entry?" description="It gets no number and changes no balance." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectEntry} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Entry rejected"); return null;
  }} />;
}
