import { useCallback, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { useLazyCreditOrdersQuery } from "../api/ledger-api";
import { useFundingOptions, useFundingWrites } from "../hooks/use-funding";
import { dayBases, fundingKind, fundingPath, guaranteeTypes, kindLabel, plan as plans, registers, repaymentPlans, sourceSchema, type FundingOptions, type Register } from "../lib/funding";
import { amountOf, dateOrNull, fundingFormSchema, linesOf, picked, planRows, type FundingFormValues } from "../lib/funding-forms";
import { currencyName, dateText, dayInBooks, ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { PlanEditor } from "./plan-editor";

type Field = WizardField<FundingFormValues>;
const S = InputTypes;
const names = (items: readonly { id: string; name: string }[]) => items.map((item) => ({ value: item.id, label: item.name }));

function loanFields(form: { revolving: boolean; plan: number; variable: boolean }, credits: Field[]): Field[] {
  const spread = !form.revolving && (form.plan === plans.equalPrincipal || form.plan === plans.equalPayments);
  return [
    ...credits,
    { type: S.NUMBER, name: "rate", label: "Interest a year, in percent", min: 0, step: 0.000001, description: "Zero for a loan without interest." },
    { type: S.SELECT, name: "dayBasis", label: "Interest is counted on", mode: "single", source: "sync", options: dayBases, required: true },
    { type: S.CHECKBOX, name: "variable", label: "The rate follows a reference rate" },
    ...(form.variable ? [{ type: S.TEXT, name: "referenceRate", label: "Reference rate and margin", required: true, placeholder: "For example, Ghana Reference Rate + 4%" } satisfies Field] : []),
    { type: S.CHECKBOX, name: "revolving", label: "What is repaid can be drawn again" },
    ...(form.revolving ? [] : [{ type: S.SELECT, name: "plan", label: "Repaid", mode: "single", source: "sync", options: repaymentPlans, required: true } satisfies Field]),
    ...(spread ? [{ type: S.NUMBER, name: "repayEveryMonths", label: "Months between repayments", min: 1, max: 60, required: true } satisfies Field, { type: S.DATE, name: "firstRepaymentOn", label: "First repayment", placeholder: "One period after the start" } satisfies Field] : []),
    ...(form.plan === plans.equalPayments && !form.revolving ? [] : [{ type: S.NUMBER, name: "interestEveryMonths", label: "Months between payments of interest", min: 0, max: 60, description: "Zero when interest is paid with the loan." } satisfies Field]),
    { type: S.CHECKBOX, name: "onDemand", label: "The lender can ask for it back at any time" },
    { type: S.CHECKBOX, name: "relatedParty", label: "The lender is a related party" },
  ];
}

function CreateForm({ company, register, options, optionsMessage, onClose }: { company: LedgerCompany; register: Register; options: FundingOptions; optionsMessage: string; onClose: () => void }) {
  const navigate = useNavigate(); const permission = usePermissionAction(register.keys.create); const { create, busy } = useFundingWrites(register, company.id);
  const [findOrders] = useLazyCreditOrdersQuery(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const first = register.kinds[0];
  const form = useForm<FundingFormValues>({ resolver: zodResolver(fundingFormSchema), defaultValues: { kind: { value: String(first), label: kindLabel(first) }, number: "", bankReference: "", purpose: "", facility: null, bank: null, beneficiary: null,
    currency: { value: company.ledgerCurrency.id, label: currencyName(company.ledgerCurrency) }, startDate: dayInBooks(company), endDate: null, amount: null, rate: null, dayBasis: dayBases[0] ?? null, plan: repaymentPlans[0] ?? null, repayEveryMonths: 1, interestEveryMonths: 1, firstRepaymentOn: null, pays: null,
    variable: false, revolving: false, relatedParty: false, onDemand: false, referenceRate: "", tolerancePercent: null, latestShipmentOn: null, deferredDays: 0, marginPercent: null, replyDays: 5, papers: "", guarantee: null, orders: [], security: "", instalments: [] } });
  const shown = form.watch(["kind", "facility", "plan", "revolving", "variable", "orders"]); const [chosenKind, facility, chosenPlan, revolving, variable, orders] = shown;
  const kind = picked(chosenKind?.value, register.kinds, first); const loan = register === registers.loans; const credit = register === registers.credits; const guarantee = register === registers.guarantees;
  const loadOrders = useCallback<SelectLoader>(async (search, _page, signal) => {
    const request = findOrders({ ...ledgerAudit.credits, companyId: company.id, ...(search ? { searchQuery: search } : {}) });
    signal.addEventListener("abort", () => request.abort(), { once: true });
    const found = sourceSchema.parse(await request.unwrap());
    return { options: found.map((item) => ({ value: item.id, label: [item.code, item.supplier, item.total === null ? null : formatMoney(item.total, item.currency)].filter(Boolean).join(" · ") })), hasNext: false, hasPrevious: false };
  }, [company.id, findOrders]);
  const pays: Field[] = kind === fundingKind.tradeLoan ? [{ type: S.SELECT, name: "pays", label: "Pays the letter of credit or collection", mode: "single", source: "sync", searchable: true, options: options.credits.map((item) => ({ value: item.id, label: item.number })), placeholder: "None, it is drawn as money" }] : [];
  const fields: Field[] = [
    ...(register.kinds.length > 1 ? [{ type: S.SELECT, name: "kind", label: "Kind", mode: "single", source: "sync", options: register.kinds.map((item) => ({ value: String(item), label: kindLabel(item) })), required: true } satisfies Field] : []),
    { type: S.TEXT, name: "number", label: "Number", required: true, placeholder: loan ? "For example, LOAN-2026-01" : "The company's own number" },
    { type: S.TEXT, name: "purpose", label: "What it is for", required: true },
    ...(guarantee ? [{ type: S.SELECT, name: "guarantee", label: "Kind of guarantee", mode: "single", source: "sync", options: guaranteeTypes, required: true } satisfies Field] : []),
    { type: S.SELECT, name: "facility", label: "Facility", mode: "single", source: "sync", searchable: true, options: names(options.facilities), placeholder: "Outside any facility", description: "Takes room of its limit, and gives the bank and the currency." },
    ...(facility ? [] : [{ type: S.SELECT, name: "bank", label: loan ? "Bank or lender" : "Bank", mode: "single", source: "sync", searchable: true, options: names(options.names), required: true } satisfies Field,
      { type: S.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", searchable: true, options: options.currencies.map((item) => ({ value: item.id, label: currencyName(item) })), required: true } satisfies Field]),
    ...(credit ? [{ type: S.SELECT, name: "orders", label: "Purchase orders it pays", mode: "multiple", source: "async", loadOptions: loadOrders, placeholder: "Search by number or supplier", wrapSelectedLabels: true } satisfies Field] : []),
    ...(loan || orders.length ? [] : [{ type: S.SELECT, name: "beneficiary", label: guarantee ? "In favour of" : "Supplier", mode: "single", source: "sync", searchable: true, options: names(options.names), required: true } satisfies Field]),
    { type: S.NUMBER, name: "amount", label: "Amount", min: 0, step: 0.01, required: true },
    { type: S.DATE, name: "startDate", label: "From", required: true }, { type: S.DATE, name: "endDate", label: loan ? "Last day" : "Expires", required: true },
    ...(loan ? loanFields({ revolving, plan: Number(chosenPlan?.value), variable }, pays) : [
      { type: S.NUMBER, name: "marginPercent", label: "Deposit the bank holds, in percent", min: 0, max: 100, step: 0.01 } satisfies Field]),
    ...(credit ? [{ type: S.NUMBER, name: "tolerancePercent", label: "Tolerance, in percent", min: 0, max: 50, step: 0.01, description: "How far the papers may go above the amount." } satisfies Field, { type: S.DATE, name: "latestShipmentOn", label: "Latest day of shipment" } satisfies Field,
      { type: S.NUMBER, name: "deferredDays", label: "Days until the papers are paid", min: 0, max: 720, description: "Zero when they are paid at sight." } satisfies Field, { type: S.NUMBER, name: "replyDays", label: "Days to answer the papers", min: 1, max: 60 } satisfies Field,
      { type: S.TEXTAREA, name: "papers", label: "Papers the supplier must present, one on each line" } satisfies Field] : []),
    { type: S.TEXT, name: "bankReference", label: "The bank's own number" }, { type: S.TEXTAREA, name: "security", label: "Security and conditions" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.startDate || !values.endDate) return;
    setMessage(""); const thePlan = values.revolving ? plans.atEnd : picked(values.plan?.value, [0, 1, 2, 3], plans.atEnd); const spread = thePlan === plans.equalPrincipal || thePlan === plans.equalPayments; const from = options.facilities.find((item) => item.id === values.facility?.value);
    const result = await create({ requestId, kind: picked(values.kind?.value, register.kinds, first), number: values.number, bankReference: values.bankReference || null, purpose: values.purpose, facilityId: from?.id ?? null, bankId: from?.bankId ?? values.bank?.value ?? null, currencyId: from?.currencyId ?? values.currency?.value ?? "",
      beneficiaryId: loan || (credit && values.orders.length) ? null : values.beneficiary?.value ?? null, startDate: dateText(values.startDate), security: values.security || null, relatedParty: loan && values.relatedParty, variable: loan && values.variable, revolving: loan && values.revolving,
      dayBasis: picked(values.dayBasis?.value, [0, 1, 2], 0), plan: loan ? thePlan : plans.atEnd, repayEveryMonths: loan && spread ? amountOf(values.repayEveryMonths) : 0, interestEveryMonths: loan ? thePlan === plans.equalPayments ? amountOf(values.repayEveryMonths) : amountOf(values.interestEveryMonths) : 0,
      firstRepaymentOn: loan && spread ? dateOrNull(values.firstRepaymentOn) : null, paysId: kind === fundingKind.tradeLoan ? values.pays?.value ?? null : null, deferredDays: credit ? amountOf(values.deferredDays) : 0, marginPercent: loan ? 0 : amountOf(values.marginPercent), replyDays: amountOf(values.replyDays) || 5,
      papers: credit ? linesOf(values.papers) : [], ...(guarantee ? { guarantee: picked(values.guarantee?.value, [0, 1, 2, 3, 4, 5, 6], 6) } : {}), purchaseOrderIds: credit ? values.orders.map((item) => item.value) : [],
      terms: { amount: amountOf(values.amount), endDate: dateText(values.endDate), rate: loan ? amountOf(values.rate) : 0, referenceRate: loan && values.variable ? values.referenceRate : null, onDemand: loan && values.onDemand, tolerancePercent: credit ? amountOf(values.tolerancePercent) : 0,
        latestShipmentOn: credit ? dateOrNull(values.latestShipmentOn) : null, instalments: loan && thePlan === plans.byHand ? planRows(values.instalments) : [] } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Sent for approval"); onClose();
    if (typeof result.data === "string") void navigate(fundingPath(register, result.data, company.id));
  });
  const problem = form.formState.errors.instalments;
  return <FormDialog wide allowed={permission.allowed} title={`New ${register.one}`} description="Another person approves it. Until then nothing is counted against a facility." form={form} fields={fields} submitLabel="Send for approval" busy={busy} message={message || optionsMessage} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={loan && !revolving && Number(chosenPlan?.value) === plans.byHand ? <PlanEditor rows={form.watch("instalments")} message={problem?.message ?? problem?.root?.message} onChange={(rows) => form.setValue("instalments", rows, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })} /> : null} />;
}

/** A new loan, credit or guarantee. The lists to choose from come first, so nothing chosen is lost. */
export function FundingDialog({ company, register, onClose }: { company: LedgerCompany; register: Register; onClose: () => void }) {
  const { options, message } = useFundingOptions(register, company.id);
  const nothing = useMemo<FundingOptions>(() => ({ names: [], currencies: [], facilities: [], credits: [] }), []);
  return <CreateForm company={company} register={register} options={options ?? nothing} optionsMessage={message} onClose={onClose} />;
}
