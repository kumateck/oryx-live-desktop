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
import { useApproveBankDetailMutation, useCreateBankDetailMutation, useEndBankDetailMutation, useRejectBankDetailMutation } from "../api/bank-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { usePartyOptions } from "../hooks/use-party-options";
import { bankDetailFormSchema, callFormSchema, cheque, methodLabel, methodNumber, paymentMethods, type BankDetail, type BankDetailFormValues, type CallFormValues } from "../lib/bank";
import { dateText, ledgerAudit, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";

/** Where a supplier is paid. It is the usual target of payment fraud, so it asks for proof and a second person. */
export function BankDetailDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createBankDetail); const names = usePermissionAction(ledgerKeys.viewParties);
  const currencies = useLedgerCurrencies(); const parties = usePartyOptions(company); const [create, creating] = useCreateBankDetailMutation(); const [message, setMessage] = useState("");
  const form = useForm<BankDetailFormValues>({ resolver: zodResolver(bankDetailFormSchema), defaultValues: { party: null, method: paymentMethods[0], currency: null, bankName: "", branch: "", swift: "", accountName: "", accountNumber: "", evidence: "" } });
  const mobile = form.watch("method")?.value === "1";
  const fields: WizardField<BankDetailFormValues>[] = [
    names.allowed ? { type: InputTypes.SELECT, name: "party", label: "Supplier", mode: "single", source: "async", loadOptions: parties, required: true, placeholder: "Search a name" }
      : { type: InputTypes.LABEL, id: "party-denied", label: "Supplier", text: "You need access to the list of customers and suppliers to choose one." },
    { type: InputTypes.SELECT, name: "method", label: "Paid by", mode: "single", source: "sync", options: paymentMethods.filter((item) => item.value !== String(cheque)), required: true },
    { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: currencies.options, required: true, placeholder: "Currency of the payments" },
    { type: InputTypes.TEXT, name: "bankName", label: mobile ? "Mobile money network" : "Bank", required: true },
    { type: InputTypes.TEXT, name: "accountName", label: "Name on the account", required: true },
    { type: InputTypes.TEXT, name: "accountNumber", label: mobile ? "Mobile number" : "Account number or IBAN", required: true, autoComplete: "off" },
    { type: InputTypes.TEXT, name: "branch", label: "Branch" },
    { type: InputTypes.TEXT, name: "swift", label: "SWIFT code" },
    { type: InputTypes.TEXTAREA, name: "evidence", label: "What proves it", required: true, placeholder: "For example, signed letter of 3 March, on file", className: "md:col-span-2", description: "An e-mail alone proves nothing." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const method = methodNumber(values.method?.value); if (!values.party || !values.currency || method === undefined) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.bankDetails, companyId: company.id, domainEntitiesFinanceLedgerCreateFinancePartyBankDetailRequest: { partyId: values.party.value, method, currencyId: values.currency.value, bankName: values.bankName, branch: values.branch || null, swift: values.swift || null, accountName: values.accountName, accountNumber: values.accountNumber, evidence: values.evidence } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Bank details sent for approval"); onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title="New bank details of a supplier" description="Another person calls the supplier and approves them. Until then the details used now stay." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading} message={message || currencies.error || ""} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function ApproveDialog({ company, detail, onClose }: { company: LedgerCompany; detail: BankDetail; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.approveBankDetail); const [approve, approving] = useApproveBankDetailMutation(); const [message, setMessage] = useState("");
  const form = useForm<CallFormValues>({ resolver: zodResolver(callFormSchema), defaultValues: { calledPerson: "", calledOn: new Date() } });
  const fields: WizardField<CallFormValues>[] = [
    { type: InputTypes.TEXT, name: "calledPerson", label: "Who confirmed them", required: true, placeholder: "Name and role" },
    { type: InputTypes.DATE, name: "calledOn", label: "Day of the call", required: true, minDate: localDay(detail.createdAt), maxDate: new Date() },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.calledOn) return;
    setMessage("");
    const result = await approve({ ...ledgerAudit.bankDetails, companyId: company.id, id: detail.id, domainEntitiesFinanceLedgerApproveFinancePartyBankDetailRequest: { calledPerson: values.calledPerson, calledOn: dateText(values.calledOn) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Bank details approved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Approve the bank details of ${detail.party}`} description="Call the supplier on a number you had before this request, never on one that came with it, and let them say the details." form={form} fields={fields} submitLabel="Approve" busy={approving.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={<div className="space-y-1 rounded-md bg-muted p-3 text-sm"><p>{detail.accountName}, {detail.bankName}, {detail.maskedNumber} ({methodLabel(detail.method).toLowerCase()})</p><p className="text-muted-foreground">Based on: {detail.evidence}</p>{detail.warnings.map((warning) => <p key={warning} className="font-medium text-destructive">{warning}</p>)}</div>} />;
}

export type BankDetailStep = "approve" | "reject" | "end";
export function BankDetailStepDialog({ company, detail, step, onClose }: { company: LedgerCompany; detail: BankDetail; step: BankDetailStep; onClose: () => void }) {
  const [reject] = useRejectBankDetailMutation(); const [end] = useEndBankDetailMutation(); const base = { ...ledgerAudit.bankDetails, companyId: company.id, id: detail.id };
  if (step === "approve") return <ApproveDialog company={company} detail={detail} onClose={onClose} />;
  if (step === "reject") return <ReasonDialog title="Reject these bank details?" description={`${detail.party}, ${detail.maskedNumber}. The details used now stay.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectBankDetail} onClose={onClose}
    onConfirm={async (reason) => { const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Bank details rejected"); return null; }} />;
  return <ReasonDialog title="Stop using these bank details?" description={`${detail.party}, ${detail.maskedNumber}. Payments to them that are not sent yet will be stopped too.`} label="Reason" confirmLabel="Stop using" busyLabel="Saving…" maxLength={500} require={ledgerKeys.endBankDetail} onClose={onClose}
    onConfirm={async (reason) => { const result = await end({ ...base, domainEntitiesFinanceLedgerFinanceReasonRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Bank details ended"); return null; }} />;
}
