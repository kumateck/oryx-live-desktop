import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard } from "@/shared/forms/form-wizard";
import { useCreateDealingMutation } from "../api/group-api";
import { usePartners } from "../hooks/use-dealing-choices";
import { useDealingFields } from "../hooks/use-dealing-fields";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { basisNumber, dealingFormSchema, dealingKind, dealingPath, kindNumber, settles, type DealingFormValues } from "../lib/dealings";
import { currencyName, dateText, dayInBooks, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { DealingLotsEditor } from "./dealing-lots-editor";
import { DealingPartsEditor } from "./dealing-parts-editor";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

function DealingForm({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate(); const permission = usePermissionAction(ledgerKeys.createDealing); const partners = usePartners(company); const currencies = useLedgerCurrencies(); const [create, creating] = useCreateDealingMutation(); const [message, setMessage] = useState("");
  // One number per form: sending it again after a lost answer finds the dealing already made instead of making another.
  const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<DealingFormValues>({ resolver: zodResolver(dealingFormSchema), defaultValues: { kind: null, other: null, claim: "yes", date: dayInBooks(company), dueDate: null, document: "", description: "", currency: { value: company.ledgerCurrency.id, label: currencyName(company.ledgerCurrency) },
    amount: null, priceBasis: null, agreement: "", costAccount: null, lots: [], parts: [] } });
  const [kindOption, other, claim, currency] = form.watch(["kind", "other", "claim", "currency"]); const kind = kindNumber(kindOption?.value); const fields = useDealingFields(company, kind, claim, partners.options, currencies.options);
  // The batches of a sale and the parts of a payment belong to the kind that was chosen.
  useEffect(() => { form.setValue("lots", kind === dealingKind.goods ? [{ lot: null, quantity: Number.NaN, amount: Number.NaN }] : []); }, [form, kind]);
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const chosen = kindNumber(values.kind?.value); if (chosen === undefined || !values.other || !values.date || !values.currency) return;
    setMessage(""); const goods = chosen === dealingKind.goods; const settling = settles(chosen); const isClaim = goods || chosen === dealingKind.setOff || values.claim === "yes";
    const result = await create({ ...ledgerAudit.dealings, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceDealingRequest: { requestId, kind: chosen, otherCompanyId: values.other.value, isClaim, date: dateText(values.date), dueDate: values.dueDate && !settling ? dateText(values.dueDate) : null,
      document: values.document || null, description: values.description, currencyId: values.currency.value, amount: goods || settling ? 0 : values.amount ?? 0, priceBasis: goods ? basisNumber(values.priceBasis?.value) : 0, agreement: values.agreement || null,
      costAccountId: chosen === dealingKind.paidOnBehalf && !isClaim ? values.costAccount?.value ?? null : null, lots: goods ? values.lots.map((lot) => ({ lotId: lot.lot?.value ?? "", quantity: lot.quantity, amount: lot.amount })) : [],
      parts: settling ? values.parts.flatMap((part) => part.amount ? [{ dealingId: part.dealingId, amount: part.amount }] : []) : [] } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Dealing sent for approval"); if (typeof result.data === "string") void navigate(dealingPath(company.id, result.data));
  });
  if (partners.loaded && !partners.options.length) return <p className="text-sm text-muted-foreground">This company belongs to no group with another company yet. A person of the group adds it on Group companies.</p>;
  return <form noValidate aria-label="New dealing" onSubmit={(event) => void submit(event)} className="min-h-0 flex-1 space-y-4 overflow-y-auto"><section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={fields} className="md:grid-cols-2 xl:grid-cols-3" /></section>
    {partners.problem ? <ProblemNote message={partners.problem} onRetry={partners.retry} /> : null}{currencies.error ? <ProblemNote message={currencies.error} /> : null}
    {kind === dealingKind.goods ? <DealingLotsEditor form={form} company={company} /> : settles(kind) && other && currency ? <DealingPartsEditor key={`${kind}:${other.value}:${currency.value}:${claim}`} form={form} company={company} other={other} currency={currency} setOff={kind === dealingKind.setOff} claim={claim === "yes"} />
      : settles(kind) ? <p className="text-sm text-muted-foreground">Choose the other company to see what is open.</p> : null}
    {message ? <ProblemNote message={message} /> : null}
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={creating.isLoading} onClick={() => void navigate(-1)}>Cancel</Button><Button type="submit" disabled={creating.isLoading || !permission.allowed}>{creating.isLoading ? <><Spinner />Sending…</> : "Send for approval"}</Button></div></form>;
}

/** Prepares one document for both companies. */
export function DealingFormPage() {
  return <LedgerFrame title="New dealing" description="Another person of this company approves it. Then the other company accepts it, and both books take their side together.">{(company) => <DealingForm key={company.id} company={company} />}</LedgerFrame>;
}
