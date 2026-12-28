import { useEffect, useState } from "react";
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
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useCreateLeaseMutation, usePreviewLeaseMutation } from "../api/ledger-api";
import { useLeaseOptions, type AssetChoices } from "../hooks/use-asset-options";
import { rulesOf } from "../lib/asset-rules";
import { assetKind } from "../lib/assets";
import { emptyLease, exemptionsFor, leaseFormSchema, leasePath, leasePreviewSchema, leaseRequest, paymentList, shareFrom, type LeaseFormValues, type LeasePreview } from "../lib/leases";
import { currencyName, dateText, dayInBooks, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { Figure } from "./figures";
import { LeasePaymentsEditor } from "./lease-payments-editor";
import { LeaseSchedule } from "./lease-schedule";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

type Fields = WizardField<LeaseFormValues>[];
/** What decides the plan. A plan that was worked out from other numbers is no longer shown. */
const planKey = (values: LeaseFormValues) => JSON.stringify([values.startsOn ? dateText(values.startsOn) : "", values.yearRate, paymentList(values.groups)]);

function LeaseForm({ company, choices }: { company: LedgerCompany; choices: AssetChoices }) {
  const navigate = useNavigate(); const permission = usePermissionAction(ledgerKeys.createLease); const [create, creating] = useCreateLeaseMutation(); const [work, working] = usePreviewLeaseMutation();
  const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID()); const [plan, setPlan] = useState<{ key: string; data: LeasePreview } | null>(null);
  const form = useForm<LeaseFormValues>({ resolver: zodResolver(leaseFormSchema), defaultValues: emptyLease(dayInBooks(company)) }); const values = form.watch(); const { setValue } = form; const classId = values.class?.value;
  useEffect(() => { const chosen = choices.classes.find((item) => item.id === classId); const rules = chosen ? rulesOf(chosen) : null; if (rules) setValue("factory", rules.factory); }, [choices, classId, setValue]);
  const exempt = values.exemption?.value !== "0"; const currency = values.currency?.label ?? ""; const symbol = null; const key = planKey(values);
  const what: Fields = [{ type: InputTypes.TEXT, name: "name", label: "What is leased", required: true, placeholder: "For example, Warehouse in Tema" }, { type: InputTypes.TEXT, name: "lessor", label: "Whose it is", required: true }, { type: InputTypes.SELECT, name: "class", label: "Class", mode: "single", source: "sync", options: choices.classes.filter((item) => !item.closed && rulesOf(item) && item.kind === assetKind.rightOfUse).map((item) => ({ value: item.id, label: item.name })), required: true },
    { type: InputTypes.TEXT, name: "contract", label: "Contract number" }, { type: InputTypes.TEXT, name: "number", label: "Number", placeholder: "Empty gives the next one" }, { type: InputTypes.CHECKBOX, name: "factory", label: "Used in production" }];
  const terms: Fields = [{ type: InputTypes.DATE, name: "startsOn", label: "First day", required: true, description: "For a lease from before ORYX, the day it is taken on." }, { type: InputTypes.DATE, name: "endsOn", label: "Last day", required: true }, { type: InputTypes.SELECT, name: "currency", label: "Currency of the contract", mode: "single", source: "sync", options: choices.currencies, required: true },
    { type: InputTypes.SELECT, name: "exemption", label: "In the books", mode: "single", source: "sync", options: exemptionsFor(choices.leaseRules), required: true, className: exempt ? "md:col-span-3" : "" },
    ...(values.exemption?.value === "2" && choices.leaseRules?.lowValue != null ? [{ type: InputTypes.NUMBER, name: "newValue", label: `What it costs when new, in ${currencyName(company.ledgerCurrency)}`, min: 0, required: true, className: "md:col-span-3", description: `The company allows up to ${statementAmount(choices.leaseRules.lowValue, null)}.` } as const] : []),
    ...(exempt ? [] : [{ type: InputTypes.NUMBER, name: "yearRate", label: "Interest of a year, in %", min: 0, max: 100, required: true, description: "The rate in the contract, or the rate at which the company could borrow." } as const, { type: InputTypes.CHECKBOX, name: "purchaseOption", label: "The company will buy it at the end" } as const,
      ...(values.purchaseOption ? [{ type: InputTypes.NUMBER, name: "assetMonths", label: "Life of the thing, in months", min: 1, description: "Empty takes the months of the lease." } as const] : []), { type: InputTypes.NUMBER, name: "startCosts", label: "Costs to get the lease, paid", min: 0 } as const, { type: InputTypes.NUMBER, name: "incentive", label: "Received from the lessor", min: 0 } as const]),
    { type: InputTypes.TEXTAREA, name: "note", label: "Note", className: "md:col-span-3" }];
  const canPlan = Boolean(values.startsOn) && values.yearRate > 0 && paymentList(values.groups).length > 0;
  const preview = async () => {
    if (!values.startsOn) return;
    setMessage("");
    const result = await work({ ...ledgerAudit.leases, companyId: company.id, domainEntitiesFinanceLedgerPreviewFinanceLeaseRequest: { startsOn: dateText(values.startsOn), yearRate: shareFrom(values.yearRate), payments: paymentList(values.groups) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    const parsed = leasePreviewSchema.safeParse(result.data); if (parsed.success) setPlan({ key, data: parsed.data }); else setMessage("The plan could not be read.");
  };
  const submit = form.handleSubmit(async (made) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await create({ ...ledgerAudit.leases, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceLeaseRequest: leaseRequest(made, requestId) });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Lease sent for approval"); if (typeof result.data === "string") void navigate(leasePath(result.data, company.id));
  });
  return <form noValidate aria-label="New lease" onSubmit={(event) => void submit(event)} className="min-h-0 flex-1 space-y-4 overflow-y-auto">
    <section aria-label="The lease" className="space-y-3 rounded-lg border bg-card p-4"><h2 className="font-semibold">The lease</h2><FormWizard form={form} fields={what} className="md:grid-cols-3" /></section>
    <section aria-label="Contract" className="space-y-3 rounded-lg border bg-card p-4"><h2 className="font-semibold">Contract</h2><FormWizard form={form} fields={terms} className="md:grid-cols-3" />{exempt ? <p className="text-sm text-muted-foreground">Nothing is posted now. Each payment is rent on the day it is paid.</p> : null}</section>
    <LeasePaymentsEditor form={form} currency={currency} symbol={symbol} />
    {exempt ? null : <section aria-label="Plan" className="space-y-3"><Button type="button" variant="outline" size="sm" disabled={!canPlan || working.isLoading} onClick={() => void preview()}>{working.isLoading ? <><Spinner />Working out…</> : "Show the debt and the plan"}</Button>
      {plan?.key === key ? <><dl className="grid grid-cols-3 gap-3"><Figure label="Debt on the first day" value={statementAmount(plan.data.liability, symbol)} /><Figure label="Interest in all" value={statementAmount(plan.data.interest, symbol)} /><Figure label="Payments in all" value={statementAmount(plan.data.payments, symbol)} /></dl><LeaseSchedule rows={plan.data.rows} symbol={symbol} /></> : null}</section>}
    {message ? <ProblemNote message={message} /> : null}
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={creating.isLoading} onClick={() => void navigate(-1)}>Cancel</Button><Button type="submit" disabled={creating.isLoading || !permission.allowed}>{creating.isLoading ? <><Spinner />Sending…</> : "Send for approval"}</Button></div>
  </form>;
}

function Loaded({ company }: { company: LedgerCompany }) {
  const { choices, ready, problem, retry } = useLeaseOptions(company);
  if (problem) return <ProblemNote message={problem} onRetry={retry} />;
  return ready ? <LeaseForm company={company} choices={choices} /> : <FormPageSkeleton label="Loading the form" />;
}
export function LeaseFormPage() {
  return <LedgerFrame title="New lease" description="A lease puts a debt and the right to use the thing in the books, unless it is short or of low value. Another person approves it.">{(company) => <Loaded key={company.id} company={company} />}</LedgerFrame>;
}
