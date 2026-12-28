import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { usePayStaffAdvanceMutation, useSubmitExpenseClaimMutation, useWithdrawExpenseDocumentMutation } from "../api/ledger-api";
import { useCashBoxes } from "../hooks/use-expense-choices";
import { useDecideExpense } from "../hooks/use-expense-steps";
import { approvalFormSchema, payFormSchema, type ApprovalFormValues, type PayFormValues } from "../lib/expense-forms";
import { expenseKind, kindInfo, totalsText, type ExpenseDetail } from "../lib/expenses";
import { dateText, ledgerAudit, ledgerDate, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { CashDialog } from "./cash-dialog";

export type OpenStep = "submit" | "withdraw" | "approve" | "reject" | "pay" | "return";
interface StepProps { company: LedgerCompany; document: ExpenseDetail; onClose: () => void }

export function WarningList({ warnings }: { warnings: ExpenseDetail["warnings"] }) {
  return <ul className="list-disc space-y-1 pl-5 text-sm">{warnings.map((item) => <li key={item.key} className="break-words">{item.line ? `Line ${item.line}: ` : ""}{item.detail}</li>)}</ul>;
}

function ApproveDialog({ company, document, onClose }: StepProps) {
  const info = kindInfo(document.kind); const { approve } = useDecideExpense(company); const { warnings } = document; const claim = document.kind === expenseKind.claim;
  // Approving in spite of a warning is a task of its own, with its own key.
  const permission = usePermissionAction({ kind: "all", permissions: [info.approve, ...(warnings.length ? [ledgerKeys.approveException] : [])] });
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  const lastCost = document.lines.reduce((last, line) => line.date > last ? line.date : last, document.date); const today = new Date();
  const why = warnings.length > 0 || document.kind === expenseKind.count;
  const form = useForm<ApprovalFormValues>({ resolver: zodResolver(approvalFormSchema(why ? "needed" : "optional")), defaultValues: { date: today, reason: "" } });
  const fields: WizardField<ApprovalFormValues>[] = [
    ...(claim ? [{ type: InputTypes.DATE, name: "date", label: "Counts in the books on", required: true, minDate: localDay(lastCost), maxDate: today, description: "From the last cost to today. Its exchange rate is the one of this day." } as const] : []),
    { type: InputTypes.TEXTAREA, name: "reason", label: document.kind === expenseKind.count ? "What explains the difference" : warnings.length ? "Why you approve it in spite of this" : "Note", required: why },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setBusy(true); setMessage("");
    const result = await approve(document.kind, document.id, { ...(claim && values.date ? { date: dateText(values.date) } : {}), reason: values.reason || null, acceptedWarnings: warnings.map((item) => item.key) });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`${document.number} approved`); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Approve ${document.number}?`} description={`${info.label} of ${document.who ?? document.createdBy ?? "–"}, ${totalsText(document)}.`} form={form} fields={fields} columns="" submitLabel="Approve" busy={busy}
    message={message || (permission.allowed ? "" : warnings.length ? "This has warnings. Somebody who may approve exceptions must decide it." : "You do not have permission to approve this.")} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={warnings.length ? <section aria-label="Warnings" className="space-y-1 rounded-lg border border-amber-500/50 bg-amber-500/10 p-3"><h3 className="text-sm font-medium">Look at this first</h3><WarningList warnings={warnings} /></section> : null} />;
}

function PayDialog({ company, document, onClose }: StepProps) {
  const permission = usePermissionAction(ledgerKeys.payAdvance); const { has } = useAccess(); const seesCash = has(ledgerKeys.viewPettyCash);
  const [pay, paying] = usePayStaffAdvanceMutation(); const [message, setMessage] = useState("");
  const currency = document.totals[0]?.currency.id; const { boxes, problem } = useCashBoxes(company, !seesCash);
  const options = boxes.filter((item) => !item.isClosed && item.currency.id === currency).map((item) => ({ value: item.id, label: item.name }));
  const form = useForm<PayFormValues>({ resolver: zodResolver(payFormSchema), defaultValues: { date: new Date(), box: null } });
  const fields: WizardField<PayFormValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "Paid on", required: true, minDate: localDay(document.date), maxDate: new Date() },
    ...(options.length ? [{ type: InputTypes.SELECT, name: "box", label: "Paid from", mode: "single", source: "sync", options, placeholder: "The bank" } as const] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await pay({ ...ledgerAudit.advances, companyId: company.id, id: document.id, domainEntitiesFinanceLedgerPayFinanceAdvanceRequest: { date: dateText(values.date), boxId: values.box?.value ?? null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Payment recorded"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Record the payment of ${document.number}`} description={`${totalsText(document)} for ${document.who ?? "–"}. Record it only once the money was handed over.`} form={form} fields={fields} submitLabel="Record payment" busy={paying.isLoading}
    message={message || problem || ""} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** One step of a document. */
export function DocumentStepDialog({ step, ...props }: StepProps & { step: OpenStep }) {
  const { company, document, onClose } = props; const info = kindInfo(document.kind); const { reject } = useDecideExpense(company);
  const [send] = useSubmitExpenseClaimMutation(); const [withdraw] = useWithdrawExpenseDocumentMutation(); const ask = { ...ledgerAudit.expenses, companyId: company.id, id: document.id };
  switch (step) {
    case "approve": return <ApproveDialog {...props} />;
    case "pay": return <PayDialog {...props} />;
    case "return": return <CashDialog company={company} kind={expenseKind.advanceReturn} advance={document} onClose={onClose} />;
    case "submit": return <ConfirmActionDialog title={`Send ${document.number} for approval?`} description="You cannot change it afterwards. You can take it back until it is decided." confirmLabel="Send for approval" busyLabel="Sending…" destructive={false} require={ledgerKeys.submitClaim} onClose={onClose} onConfirm={async () => {
      const result = await send(ask); if ("error" in result) return apiErrorMessage(result.error);
      toast.success(`${document.number} sent for approval`); return null;
    }} />;
    case "withdraw": return <ConfirmActionDialog title={`Take ${document.number} back?`} description="It stays on the list as taken back and cannot be used again." confirmLabel="Take back" busyLabel="Taking back…" require={ledgerKeys.withdrawExpense} onClose={onClose} onConfirm={async () => {
      const result = await withdraw(ask); if ("error" in result) return apiErrorMessage(result.error);
      toast.success(`${document.number} taken back`); return null;
    }} />;
    case "reject": return <ReasonDialog title={`Reject ${document.number}?`} description={`${info.label} of ${document.who ?? document.createdBy ?? "–"} on ${ledgerDate(document.date)}. The reason is shown to the person.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={info.reject} onClose={onClose} onConfirm={async (reason) => {
      const result = await reject(document.kind, document.id, reason); if ("error" in result) return apiErrorMessage(result.error);
      toast.success(`${document.number} rejected`); return null;
    }} />;
  }
}
