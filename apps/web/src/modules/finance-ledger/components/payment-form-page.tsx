import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useCreatePaymentRunMutation } from "../api/bank-api";
import { useBankAccounts } from "../hooks/use-bank-accounts";
import { usePaymentChoice } from "../hooks/use-payment-choice";
import { methodNumber, paymentMethods, paymentRunPath } from "../lib/bank";
import { dateText, ledgerAudit, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { choiceProblem, runFormSchema, totalsOf, type RunFormValues } from "../lib/payments";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { PayableChoices } from "./payable-choices";

const inDays = (days: number) => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days); };

function PaymentForm({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate(); const { has } = useAccess(); const permission = usePermissionAction(ledgerKeys.createPayments);
  const bank = useBankAccounts(company); const choice = usePaymentChoice(); const [create, creating] = useCreatePaymentRunMutation(); const [message, setMessage] = useState("");
  const form = useForm<RunFormValues>({ resolver: zodResolver(runFormSchema), defaultValues: { bank: null, method: paymentMethods[0], payDate: inDays(0), dueTo: inDays(7) } });
  const [method, payDate, dueTo] = useWatch({ control: form.control, name: ["method", "payDate", "dueTo"] });
  void form.formState.errors;
  const fields: WizardField<RunFormValues>[] = [
    { type: InputTypes.SELECT, name: "bank", label: "Pay from", mode: "single", source: "sync", options: bank.options, required: true, placeholder: bank.loading ? "Loading…" : "Bank account" },
    { type: InputTypes.SELECT, name: "method", label: "Pay by", mode: "single", source: "sync", options: paymentMethods, required: true },
    { type: InputTypes.DATE, name: "payDate", label: "Pay on", required: true, minDate: inDays(0) },
    { type: InputTypes.DATE, name: "dueTo", label: "Show bills due by", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const problem = permission.check() ?? choiceProblem(choice.parts); if (problem) { setMessage(problem); return; }
    const by = methodNumber(values.method?.value); if (!values.bank || !values.payDate || by === undefined) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.payments, companyId: company.id, domainEntitiesFinanceLedgerCreateFinancePaymentRunRequest: { requestId: choice.requestId, bankAccountId: values.bank.value, payDate: dateText(values.payDate), method: by, items: choice.parts.map((part) => ({ id: part.choice.id, amount: part.amount })) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Payments sent for approval");
    void navigate(has(ledgerKeys.viewPayments) && typeof result.data === "string" ? paymentRunPath(company.id, result.data) : ledgerPath("", company.id));
  });
  return <form noValidate aria-label="New payments" onSubmit={(event) => void submit(event)} className="flex min-h-0 flex-1 flex-col gap-3">
    <section className="rounded-lg border bg-card p-3"><FormWizard form={form} fields={fields} className="md:grid-cols-4" /></section>
    {bank.error ? <ProblemNote message={bank.error} onRetry={bank.retry} /> : !bank.loading && !bank.options.length ? <ProblemNote message="No bank account is approved yet, so nothing can be paid." /> : null}
    {method && payDate && dueTo ? <PayableChoices company={company} choice={choice} method={method.value} payDate={dateText(payDate)} dueTo={dateText(dueTo)} /> : null}
    {message ? <ProblemNote message={message} /> : null}
    <div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-sm">{choice.parts.length ? <>{choice.parts.length} {choice.parts.length === 1 ? "bill" : "bills"} chosen: <strong>{totalsOf(choice.parts.map((part) => ({ currency: part.choice.currency, amount: part.amount }))).map((total) => formatMoney(total.amount, total.currency.symbol)).join(" and ")}</strong></> : "Nothing chosen yet"}</p>
      <div className="flex gap-2">{choice.parts.length ? <Button type="button" variant="ghost" disabled={creating.isLoading} onClick={choice.clear}>Clear the choice</Button> : null}<Button type="button" variant="outline" disabled={creating.isLoading} onClick={() => void navigate(-1)}>Cancel</Button>
        <Button type="submit" disabled={creating.isLoading || !permission.allowed}>{creating.isLoading ? <><Spinner />Sending…</> : "Send for approval"}</Button></div></div>
  </form>;
}

export function PaymentFormPage() {
  return <LedgerFrame title="New payments" description="Bills of one supplier in one currency become one payment. Another person approves the run before anything can go to the bank.">
    {(company) => <PaymentForm key={company.id} company={company} />}
  </LedgerFrame>;
}
