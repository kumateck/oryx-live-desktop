import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useRecordReceiptMutation, useRecordTransferMutation, useReturnReceiptMutation } from "../api/bank-api";
import { useBankAccounts } from "../hooks/use-bank-accounts";
import { usePartyOptions } from "../hooks/use-party-options";
import { accountLabel, methodNumber, paymentMethods, type BankAccount, type BankLine } from "../lib/bank";
import { dateText, ledgerAudit, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { receiptFormSchema, transferFormSchema, type Receipt, type ReceiptFormValues, type TransferFormValues } from "../lib/payments";
import { recordedSchema } from "../lib/payment-setup";
import { ReturnDialog } from "./payment-result-dialogs";

const today = () => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), now.getDate()); };

/** Says whether it is posted, or waits because the company asks for a second person. */
const said = (data: { waits?: boolean } | undefined, posted: string) => { const read = recordedSchema.safeParse(data); toast.success(read.success && read.data.waits ? "Sent to another person for approval" : posted); };

/** Money from a customer, typed in or taken from the bank line that shows it. It stays open for the customer until it is matched with invoices. */
export function ReceiptDialog({ company, from, onClose }: { company: LedgerCompany; from?: { account: BankAccount; line: BankLine }; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.recordReceipt); const names = usePermissionAction(ledgerKeys.viewParties);
  const bank = useBankAccounts(company); const parties = usePartyOptions(company); const [record, recording] = useRecordReceiptMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<ReceiptFormValues>({ resolver: zodResolver(receiptFormSchema), defaultValues: { bank: from ? { value: from.account.id, label: accountLabel(from.account) } : null, party: null, date: from ? localDay(from.line.date) : today(), method: paymentMethods[0], amount: from?.line.amount ?? Number.NaN, reference: from?.line.reference?.slice(0, 100) ?? "" } });
  const fields: WizardField<ReceiptFormValues>[] = [
    names.allowed ? { type: InputTypes.SELECT, name: "party", label: "Customer", mode: "single", source: "async", loadOptions: parties, required: true, placeholder: "Search a name" }
      : { type: InputTypes.LABEL, id: "party-denied", label: "Customer", text: "You need access to the list of customers and suppliers to choose one." },
    { type: InputTypes.SELECT, name: "bank", label: "Bank account", mode: "single", source: "sync", options: bank.options, required: true, disabled: Boolean(from), placeholder: "Where it came in" },
    { type: InputTypes.DATE, name: "date", label: "Day it came in", required: true, maxDate: today(), disabled: Boolean(from) },
    { type: InputTypes.NUMBER, name: "amount", label: "Amount", min: 0, required: true, disabled: Boolean(from), description: "In the currency of the bank account." },
    { type: InputTypes.SELECT, name: "method", label: "Paid by", mode: "single", source: "sync", options: paymentMethods, required: true },
    { type: InputTypes.TEXT, name: "reference", label: "Reference", required: true, placeholder: "What the bank shows, or the cheque number" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const method = methodNumber(values.method?.value); if (!values.bank || !values.party || !values.date || method === undefined) return;
    setMessage("");
    const result = await record({ ...ledgerAudit.receipts, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceReceiptRequest: { requestId, bankAccountId: values.bank.value, partyId: values.party.value, date: dateText(values.date), method, amount: values.amount, reference: values.reference, items: [], statementLineId: from?.line.id ?? null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    said(result.data, "Money received recorded and posted"); onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title="Money received" description="It is posted at once, or after another person approves it when the company asks for that. Match it with the customer's invoices under Open items." form={form} fields={fields} submitLabel="Record" busy={recording.isLoading} message={message || bank.error || ""} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function ReturnedReceiptDialog({ company, receipt, onClose }: { company: LedgerCompany; receipt: Receipt; onClose: () => void }) {
  const [back] = useReturnReceiptMutation();
  return <ReturnDialog title={`Money from ${receipt.party} went back?`} description="Use this when the bank took the whole amount back, as for a cheque without cover. The invoices it settled are open again." from={receipt.date} permissionKey={ledgerKeys.returnReceipt} onClose={onClose}
    save={async (values) => { const result = await back({ ...ledgerAudit.receipts, companyId: company.id, id: receipt.id, domainEntitiesFinanceLedgerReturnFinancePaymentRequest: values }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Return recorded and posted"); return null; }} />;
}

/** Money moved between two accounts of the company. ORYX records it; the person moves it at the bank. */
export function TransferDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.recordTransfer); const bank = useBankAccounts(company); const [record, recording] = useRecordTransferMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<TransferFormValues>({ resolver: zodResolver(transferFormSchema), defaultValues: { from: null, to: null, sentOn: today(), sentAmount: Number.NaN, receivedOn: today(), receivedAmount: Number.NaN, reference: "" } });
  const fields: WizardField<TransferFormValues>[] = [
    { type: InputTypes.SELECT, name: "from", label: "From", mode: "single", source: "sync", options: bank.options, required: true, placeholder: "Account it left" },
    { type: InputTypes.SELECT, name: "to", label: "To", mode: "single", source: "sync", options: bank.options, required: true, placeholder: "Account it reached" },
    { type: InputTypes.DATE, name: "sentOn", label: "Day it left", required: true, maxDate: today() },
    { type: InputTypes.DATE, name: "receivedOn", label: "Day it arrived", required: true, maxDate: today() },
    { type: InputTypes.NUMBER, name: "sentAmount", label: "What left", min: 0, required: true },
    { type: InputTypes.NUMBER, name: "receivedAmount", label: "What arrived", min: 0, required: true, description: "In the currency of that account, before charges." },
    { type: InputTypes.TEXT, name: "reference", label: "Reference" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.from || !values.to || !values.sentOn || !values.receivedOn) return;
    setMessage("");
    const result = await record({ ...ledgerAudit.transfers, companyId: company.id, domainEntitiesFinanceLedgerRecordFinanceBankTransferRequest: { requestId, fromId: values.from.value, toId: values.to.value, sentOn: dateText(values.sentOn), sentAmount: values.sentAmount, receivedOn: dateText(values.receivedOn), receivedAmount: values.receivedAmount, reference: values.reference || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    said(result.data, "Transfer recorded and posted"); onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title="Transfer between bank accounts" description="Record a transfer you already made at the bank. It is posted at once, or after another person approves it when the company asks for that." form={form} fields={fields} submitLabel="Record" busy={recording.isLoading} message={message || bank.error || ""} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
