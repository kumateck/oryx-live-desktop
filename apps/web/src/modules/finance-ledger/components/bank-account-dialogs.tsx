import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveBankAccountMutation, useAskBankLimitsMutation, useCloseBankAccountMutation, useCreateBankAccountMutation, useRejectBankAccountMutation } from "../api/bank-api";
import { useLedgerAccountsQuery } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { bankAccountFormSchema, limitsFormSchema, limitsWait, type BankAccount, type BankAccountFormValues, type LimitsFormValues } from "../lib/bank";
import { accountSchema, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

const limitFields = [
  { type: InputTypes.NUMBER, name: "paymentLimit", label: "Most in one payment", min: 0, required: true },
  { type: InputTypes.NUMBER, name: "dailyLimit", label: "Most in one day", min: 0, required: true },
] as const;

/** A bank account of the company. Its ledger account must be an open asset with no other use than money at a bank. */
export function BankAccountDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createBankAccount); const ledger = usePermissionAction(ledgerKeys.viewAccounts);
  const currencies = useLedgerCurrencies(); const [create, creating] = useCreateBankAccountMutation(); const [message, setMessage] = useState("");
  const query = useLedgerAccountsQuery({ ...ledgerAudit.accounts, companyId: company.id }, { skip: !ledger.allowed });
  const accounts = useMemo(() => {
    const parsed = accountSchema.array().safeParse(query.currentData ?? []);
    return (parsed.success ? parsed.data : []).filter((item) => item.type === 0 && !item.isClosed && (item.role === null || item.role === 0)).map((item) => ({ value: item.id, label: `${item.number} ${item.name}` }));
  }, [query.currentData]);
  const form = useForm<BankAccountFormValues>({ resolver: zodResolver(bankAccountFormSchema), defaultValues: { name: "", bankName: "", branch: "", accountNumber: "", swift: "", currency: null, ledgerAccount: null, paymentLimit: Number.NaN, dailyLimit: Number.NaN } });
  const fields: WizardField<BankAccountFormValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true, placeholder: "For example, Main account" },
    { type: InputTypes.TEXT, name: "bankName", label: "Bank", required: true },
    { type: InputTypes.TEXT, name: "accountNumber", label: "Account number", required: true, autoComplete: "off", description: "Shown with its last four characters only." },
    { type: InputTypes.TEXT, name: "branch", label: "Branch" },
    { type: InputTypes.TEXT, name: "swift", label: "SWIFT code" },
    { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: currencies.options, required: true, placeholder: "Currency of the account" },
    { type: InputTypes.SELECT, name: "ledgerAccount", label: "Ledger account", mode: "single", source: "sync", options: accounts, required: true, placeholder: "Where its money is in the books", ...(ledger.allowed ? {} : { description: "You need access to the ledger accounts to choose one." }) },
    ...limitFields,
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.currency || !values.ledgerAccount) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.bankAccounts, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceBankAccountRequest: { name: values.name, bankName: values.bankName, branch: values.branch || null, accountNumber: values.accountNumber, swift: values.swift || null,
      currencyId: values.currency.value, ledgerAccountId: values.ledgerAccount.value, paymentLimit: values.paymentLimit, dailyLimit: values.dailyLimit } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Bank account sent for approval"); onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title="New bank account" description="Another person approves it before it can be used. Its number and currency cannot change afterwards." form={form} fields={fields} submitLabel="Send for approval"
    busy={creating.isLoading} message={message || currencies.error || (query.error ? apiErrorMessage(query.error) : "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function LimitsDialog({ company, account, onClose }: { company: LedgerCompany; account: BankAccount; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editBankLimits); const [ask, asking] = useAskBankLimitsMutation(); const [message, setMessage] = useState("");
  const form = useForm<LimitsFormValues>({ resolver: zodResolver(limitsFormSchema), defaultValues: { paymentLimit: account.paymentLimit, dailyLimit: account.dailyLimit } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await ask({ ...ledgerAudit.bankAccounts, companyId: company.id, id: account.id, domainEntitiesFinanceLedgerChangeFinanceBankLimitsRequest: { ...values, version: account.version } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("New limits sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Limits of ${account.name}`} description="The current limits stay until another person approves the new ones." form={form} fields={limitFields} submitLabel="Send for approval" busy={asking.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export type BankAccountStep = "approve" | "reject" | "limits" | "close";
/** One step on a bank account. What waits is the account itself, or its new limits. */
export function BankAccountStepDialog({ company, account, step, onClose }: { company: LedgerCompany; account: BankAccount; step: BankAccountStep; onClose: () => void }) {
  const [approve] = useApproveBankAccountMutation(); const [reject] = useRejectBankAccountMutation(); const [close] = useCloseBankAccountMutation();
  const base = { ...ledgerAudit.bankAccounts, companyId: company.id, id: account.id }; const limits = limitsWait(account); const money = (amount: number | null) => formatMoney(amount, account.currency.symbol);
  if (step === "limits") return <LimitsDialog company={company} account={account} onClose={onClose} />;
  if (step === "approve") return <ConfirmActionDialog title={limits ? "Approve the new limits?" : "Approve this bank account?"} description={limits ? `${account.name}: ${money(account.newPaymentLimit)} in one payment and ${money(account.newDailyLimit)} in one day, instead of ${money(account.paymentLimit)} and ${money(account.dailyLimit)}.`
    : `${account.name} at ${account.bankName}, ${account.maskedNumber}. At most ${money(account.paymentLimit)} in one payment and ${money(account.dailyLimit)} in one day.`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveBankAccount} onClose={onClose}
    onConfirm={async () => { const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error); toast.success(limits ? "New limits approved" : "Bank account approved"); return null; }} />;
  if (step === "reject") return <ReasonDialog title={limits ? "Reject the new limits?" : "Reject this bank account?"} description={limits ? "The current limits stay." : "It cannot be used. A corrected one can be entered."} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectBankAccount} onClose={onClose}
    onConfirm={async (reason) => { const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Rejected"); return null; }} />;
  return <ReasonDialog title={`Close ${account.name}?`} description="No new payment, receipt or transfer can use it. Its history stays. Payments under way must be finished first." label="Reason" confirmLabel="Close account" busyLabel="Closing…" maxLength={500} require={ledgerKeys.closeBankAccount} onClose={onClose}
    onConfirm={async (reason) => { const result = await close({ ...base, domainEntitiesFinanceLedgerFinanceVersionRequest: { version: account.version, reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Bank account closed"); return null; }} />;
}
