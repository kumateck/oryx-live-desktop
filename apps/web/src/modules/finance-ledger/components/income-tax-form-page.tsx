import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { usePrepareIncomeTaxMutation } from "../api/ledger-api";
import { useIncomeTax } from "../hooks/use-income-tax";
import { useTaxCodes } from "../hooks/use-tax-codes";
import { currencyName, dateText, dayInBooks, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { codeOption, codesOn, incomeTaxKinds, incomeTaxPath, monthEnd, taxKind, taxPath, type IncomeTaxPaper, type TaxCode } from "../lib/tax";
import { incomeTaxDefaults, incomeTaxFormSchema, type IncomeTaxValues } from "../lib/tax-forms";
import { IncomeTaxRows } from "./income-tax-rows";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { TaxNotice } from "./tax-notice";

function CalculationForm({ company, last, codes }: { company: LedgerCompany; last: IncomeTaxPaper | null; codes: readonly TaxCode[] }) {
  const navigate = useNavigate(); const permission = usePermissionAction(ledgerKeys.createIncomeTax); const [prepare, preparing] = usePrepareIncomeTaxMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<IncomeTaxValues>({ resolver: zodResolver(incomeTaxFormSchema), defaultValues: { ...incomeTaxDefaults(last), kind: incomeTaxKinds[0] } }); const month = form.watch("month"); const estimate = form.watch("kind")?.value === "0";
  const options = useMemo(() => codesOn(codes, month ? monthEnd(month) : dateText(dayInBooks(company)), [taxKind.profit]).map(codeOption), [codes, company, month]); const taxCurrency = company.taxCurrency ? currencyName(company.taxCurrency) : "the tax currency";
  const top: WizardField<IncomeTaxValues>[] = [
    { type: InputTypes.SELECT, name: "kind", label: "What to prepare", mode: "single", source: "sync", options: incomeTaxKinds, required: true, description: "An estimate posts nothing." }, { type: InputTypes.MONTH, name: "month", label: "Last month", required: true, minMonth: company.firstDate.slice(0, 7), maxMonth: company.lastDate.slice(0, 7) },
    ...(estimate ? [{ type: InputTypes.NUMBER, name: "expectedProfit", label: "Profit still expected in the year", required: true } as const] : []),
    { type: InputTypes.SELECT, name: "generalCode", label: "General rate", mode: "single", source: "sync", options, required: true, placeholder: options.length ? "Choose a tax code" : "No approved code for profit" }, { type: InputTypes.SELECT, name: "levyCodes", label: "Levies on the profit", mode: "multiple", source: "sync", options, placeholder: "None" },
  ];
  const deferred: WizardField<IncomeTaxValues>[] = [{ type: InputTypes.SELECT, name: "deferredCode", label: "Rate for deferred tax", mode: "single", source: "sync", options, placeholder: "The general rate" }, { type: InputTypes.TEXTAREA, name: "deferredAssetReason", label: "If deferred tax is an asset, why it can be used", rows: 2 }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.kind || !values.generalCode) return; setMessage(""); const final = values.kind.value === "1";
    const result = await prepare({ ...ledgerAudit.incomeTax, companyId: company.id, domainEntitiesFinanceLedgerPrepareFinanceIncomeTaxRequest: { requestId, kind: final ? 1 : 0, toDate: monthEnd(values.month), input: { expectedProfit: final ? 0 : values.expectedProfit ?? 0, generalCode: values.generalCode.value, levyCodes: values.levyCodes.map((item) => item.value),
      adjustments: values.adjustments.map((item) => ({ ...item, amount: item.amount ?? 0 })), shares: values.shares.map((item) => ({ code: item.code?.value ?? "", amount: item.amount ?? 0, proof: item.proof })), losses: values.losses.map((item) => ({ year: item.year ?? 0, available: item.available ?? 0, used: item.used ?? 0 })),
      differences: values.differences.map((item) => ({ ...item, bookValue: item.bookValue ?? 0, taxValue: item.taxValue ?? 0 })), deferredCode: values.deferredCode?.value ?? null, deferredAssetReason: values.deferredAssetReason || null } } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; } toast.success("Calculation sent for approval"); void navigate(typeof result.data === "string" ? incomeTaxPath(result.data, company.id) : taxPath("income-tax", company.id));
  });
  return <form noValidate aria-label="Income tax calculation" onSubmit={(event) => void submit(event)} className="min-h-0 flex-1 space-y-4 overflow-y-auto"><TaxNotice company={company} />
    {last ? <p className="text-sm text-muted-foreground">Filled in from the last calculation. Check every amount.</p> : null}<section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={top} className="md:grid-cols-2 xl:grid-cols-3" /></section>
    {(["adjustments", "shares", "losses", "differences"] as const).map((name) => <IncomeTaxRows key={name} form={form} name={name} codes={options} taxCurrency={taxCurrency} />)}
    {form.watch("differences").length ? <section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={deferred} className="md:grid-cols-2" /></section> : null}{message ? <ProblemNote message={message} /> : null}
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={preparing.isLoading} onClick={() => void navigate(-1)}>Cancel</Button><Button type="submit" disabled={preparing.isLoading || !permission.allowed}>{preparing.isLoading ? <><Spinner />Sending…</> : "Send for approval"}</Button></div></form>;
}

function Calculation({ company }: { company: LedgerCompany }) {
  const papers = useIncomeTax(company); const list = useTaxCodes(company); const problem = papers.error ?? list.error;
  if (problem) return <ProblemNote message={problem} onRetry={() => { papers.refetch(); list.refetch(); }} />;
  if (papers.loading || list.loading) return <div role="status" aria-label="Loading the form"><Skeleton className="h-64 w-full" /></div>;
  return <CalculationForm company={company} last={papers.papers[0] ?? null} codes={list.codes} />;
}

export function IncomeTaxFormPage() {
  return <LedgerFrame title="New income tax calculation" description="ORYX starts from the profit in the books. Add what tax counts in another way. Amounts are in the currency of the books.">{(company) => <Calculation key={company.id} company={company} />}</LedgerFrame>;
}
