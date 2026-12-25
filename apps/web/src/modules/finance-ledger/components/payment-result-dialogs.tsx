import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useConfirmPaymentsMutation, useFailPaymentMutation, useReturnPaymentMutation } from "../api/bank-api";
import { currencyName, dateText, ledgerAudit, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { paidFormSchema, returnFormSchema, totalsOf, type PaidFormValues, type Payment, type PaymentRun, type ReturnFormValues } from "../lib/payments";

const today = () => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), now.getDate()); };

/** Records that the bank paid, which posts the payment and settles the bills. */
export function PaidDialog({ company, run, payments, onClose }: { company: LedgerCompany; run: PaymentRun; payments: Payment[]; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.confirmPayment); const [confirm, confirming] = useConfirmPaymentsMutation(); const [message, setMessage] = useState("");
  const other = payments.some((payment) => payment.currency.id !== run.bankCurrency.id);
  const form = useForm<PaidFormValues>({ resolver: zodResolver(paidFormSchema(other)), defaultValues: { date: today(), reference: "", bankAmount: null } });
  const fields: WizardField<PaidFormValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "Day the bank paid", required: true, minDate: localDay(run.createdAt), maxDate: today() },
    { type: InputTypes.TEXT, name: "reference", label: "Reference of the bank" },
    ...(other ? [{ type: InputTypes.NUMBER, name: "bankAmount", label: `What left the account in ${currencyName(run.bankCurrency)}`, min: 0, required: true, description: "Without charges. Those are posted apart." } as const] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await confirm({ ...ledgerAudit.payments, companyId: company.id, domainEntitiesFinanceLedgerConfirmFinancePaymentsPaidRequest: { paymentIds: payments.map((payment) => payment.id), date: dateText(values.date), bankReference: values.reference || null, bankAmount: other ? values.bankAmount : null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Payment recorded and posted"); onClose();
  });
  const totals = totalsOf(payments).map((total) => formatMoney(total.amount, total.currency.symbol)).join(" and ");
  return <FormDialog allowed={permission.allowed} title="The bank paid" description={`${payments.length === 1 ? payments[0]?.party ?? "One payment" : `${payments.length} payments`}, ${totals}. This posts to the ledger and settles the bills. With a bank statement you can do this from the bank line instead.`} form={form} fields={fields} submitLabel="Record as paid" busy={confirming.isLoading}
    message={message || (other && payments.length > 1 ? "Record a payment in another currency by itself." : "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function NotPaidDialog({ company, payment, onClose }: { company: LedgerCompany; payment: Payment; onClose: () => void }) {
  const [fail] = useFailPaymentMutation();
  return <ReasonDialog title={`Payment ${payment.number} was not made?`} description="Use this only when the bank refused it or the cheque was cancelled before any money left. Its bills can then be paid again." label="What happened" confirmLabel="Record as not paid" busyLabel="Saving…" maxLength={500} require={ledgerKeys.failPayment} onClose={onClose}
    onConfirm={async (reason) => { const result = await fail({ ...ledgerAudit.payments, companyId: company.id, id: payment.id, domainEntitiesFinanceLedgerFinanceReasonRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Recorded as not paid"); return null; }} />;
}

/** The two fields for money that came back, used for payments and for money received. */
export function ReturnDialog({ title, description, from, permissionKey, save, onClose }: { title: string; description: string; from: string; permissionKey: string; save: (values: { date: string; reason: string }) => Promise<string | null>; onClose: () => void }) {
  const permission = usePermissionAction(permissionKey); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  const form = useForm<ReturnFormValues>({ resolver: zodResolver(returnFormSchema), defaultValues: { date: today(), reason: "" } });
  const fields: WizardField<ReturnFormValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "Day it came back", required: true, minDate: localDay(from), maxDate: today() },
    { type: InputTypes.TEXTAREA, name: "reason", label: "What happened", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setBusy(true); setMessage(""); const failure = await save({ date: dateText(values.date), reason: values.reason }); setBusy(false);
    if (failure) setMessage(failure); else onClose();
  });
  return <FormDialog allowed={permission.allowed} title={title} description={description} form={form} fields={fields} columns="" submitLabel="Record the return" busy={busy} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function ReturnedPaymentDialog({ company, payment, onClose }: { company: LedgerCompany; payment: Payment; onClose: () => void }) {
  const [back] = useReturnPaymentMutation();
  return <ReturnDialog title={`Payment ${payment.number} came back?`} description="The whole amount is back in the account. The bills are open again and can be paid once more." from={payment.paidOn ?? company.firstDate} permissionKey={ledgerKeys.returnPayment} onClose={onClose}
    save={async (values) => { const result = await back({ ...ledgerAudit.payments, companyId: company.id, id: payment.id, domainEntitiesFinanceLedgerReturnFinancePaymentRequest: values }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Return recorded and posted"); return null; }} />;
}
