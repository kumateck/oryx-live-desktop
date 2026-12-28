import { useCallback, useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { useCreateRebateMutation, useEarlierPurchasesMutation, useLazyRebateSuppliersQuery, useRebateItemsQuery } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { currencyName, dateText, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { countsQuantity, earlierPurchasesSchema, emptyStep, measures, rebateFormSchema, rebateItemsSchema, rebateSuppliersSchema, rewards, scopes, type RebateFormInput, type RebateFormValues } from "../lib/rebates";

type RebateForm = UseFormReturn<RebateFormInput, object, RebateFormValues>;

/** The steps, the lowest first. With a growth target each starts at a percentage above the earlier purchases. */
function StepsEditor({ form }: { form: RebateForm }) {
  const steps = useFieldArray({ control: form.control, name: "steps", keyName: "rowId" });
  const [values, growth, reward] = form.watch(["steps", "growthBase", "reward"]); const errors = form.formState.errors.steps;
  const change = { shouldDirty: true, shouldValidate: form.formState.isSubmitted } as const;
  const from = growth ? "Growth from (%)" : "From"; const gives = reward?.value === "1" ? "Rebate for each unit" : "Rebate (%)";
  const box = (index: number, name: "from" | "reward", label: string, value: number | null) => <Input type="number" min={0} step="any" className="h-8 text-right" aria-label={`${label}, step ${index + 1}`} aria-invalid={Boolean(errors?.[index]?.[name])} value={value ?? ""}
    onChange={(event) => form.setValue(`steps.${index}.${name}`, event.target.value === "" ? null : event.target.valueAsNumber, change)} />;
  return <section aria-label="Steps" className="space-y-2">
    <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-medium">Steps</h3><Button type="button" size="sm" variant="outline" disabled={steps.fields.length >= 10} onClick={() => steps.append(emptyStep)}><Plus />Add step</Button></div>
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2rem] gap-2 text-xs text-muted-foreground" aria-hidden="true"><span>{from}</span><span>{gives}</span></div>
    {steps.fields.map((row, index) => { const step = values[index]; if (!step) return null; const why = errors?.[index]?.from?.message ?? errors?.[index]?.reward?.message;
      return <div key={row.rowId}><div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2rem] items-center gap-2">{box(index, "from", from, step.from)}{box(index, "reward", gives, step.reward)}
        <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove step ${index + 1}`} disabled={steps.fields.length <= 1} onClick={() => steps.remove(index)}><Trash2 /></Button></div>{why ? <p role="alert" className="text-xs text-destructive">{why}</p> : null}</div>; })}
  </section>;
}

/** Looks up what was bought in the same days one year earlier, so that the figure growth starts from is not typed from memory. */
function EarlierPurchases({ company, form }: { company: LedgerCompany; form: RebateForm }) {
  const [ask, asking] = useEarlierPurchasesMutation(); const [answer, setAnswer] = useState("");
  const [supplier, startDate, endDate, currency, items, measure] = form.watch(["supplier", "startDate", "endDate", "currency", "items", "measure"]);
  const look = async () => {
    if (!supplier || !startDate || !endDate || !currency) return;
    const result = await ask({ ...ledgerAudit.rebates, companyId: company.id, domainEntitiesFinanceLedgerFinanceRebateBaseRequest: { partyId: supplier.value, itemKeys: items.map((item) => item.value), startDate: dateText(startDate), endDate: dateText(endDate), currencyId: currency.value } });
    if ("error" in result) { setAnswer(apiErrorMessage(result.error)); return; }
    const parsed = earlierPurchasesSchema.safeParse(result.data); if (!parsed.success) { setAnswer("The earlier purchases could not be read."); return; }
    const byValue = measure?.value === "1"; const found = byValue ? parsed.data.value : parsed.data.quantity; const days = `${ledgerDate(parsed.data.from)} to ${ledgerDate(parsed.data.to)}`;
    if (parsed.data.problem) setAnswer(parsed.data.problem);
    else if (found === null) setAnswer("These items have different units, so their quantities cannot be added.");
    else if (found <= 0) setAnswer(`Nothing is in the books for ${days}. Enter the figure from the agreement.`);
    else { form.setValue("growthBase", found, { shouldDirty: true, shouldValidate: true }); setAnswer(`${byValue ? formatMoney(found) : formatQuantityNumber(found, "calculated")} was bought from ${days}.`); }
  };
  return <div className="flex flex-wrap items-center gap-2 text-sm"><Button type="button" size="sm" variant="outline" disabled={asking.isLoading || !supplier || !startDate || !endDate || !currency || !measure} onClick={() => void look()}>Look up last year's purchases</Button>
    <p role="status" className="min-w-0 flex-1 text-muted-foreground">{answer || "Only for growth targets. Choose the supplier, days, currency and what the steps count first."}</p></div>;
}

/** Enters what a supplier promised. The terms cannot change afterwards, and another person approves them. */
export function RebateDialog({ company, onClose, onSaved }: { company: LedgerCompany; onClose: () => void; onSaved: (id: string) => void }) {
  const permission = usePermissionAction(ledgerKeys.createRebate);
  const [create, creating] = useCreateRebateMutation(); const [find] = useLazyRebateSuppliersQuery(); const currencies = useLedgerCurrencies();
  const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const form: RebateForm = useForm<RebateFormInput, object, RebateFormValues>({ resolver: zodResolver(rebateFormSchema), defaultValues: { supplier: null, name: "", reference: "", startDate: null, endDate: null, currency: { value: company.ledgerCurrency.id, label: currencyName(company.ledgerCurrency) },
    items: [], measure: null, reward: null, scope: { ...scopes[0] }, growthBase: null, steps: [emptyStep], claimDays: 30, creditDays: 30, notes: "" } });
  const [supplier, measure, reward] = form.watch(["supplier", "measure", "reward"]);
  // Items belong to a supplier, so another supplier starts with none.
  const supplierId = supplier?.value; useEffect(() => { form.setValue("items", []); }, [form, supplierId]);
  const known = useRebateItemsQuery({ ...ledgerAudit.rebates, companyId: company.id, partyId: supplier?.value ?? "" }, { skip: !supplier });
  const items = useMemo(() => { const parsed = rebateItemsSchema.safeParse(supplier ? known.currentData ?? [] : []); return parsed.success ? parsed.data.map((item) => ({ value: item.key, label: `${item.name} (${item.unit})` })) : []; }, [known.currentData, supplier]);
  const loadOptions = useCallback<SelectLoader>(async (search, _page, signal) => {
    const request = find({ ...ledgerAudit.rebates, companyId: company.id, ...(search ? { searchQuery: search } : {}) }); signal.addEventListener("abort", () => request.abort(), { once: true });
    return { options: rebateSuppliersSchema.parse(await request.unwrap()).map((item) => ({ value: item.id, label: item.name })), hasNext: false, hasPrevious: false };
  }, [company.id, find]);
  const fields: WizardField<RebateFormInput>[] = [
    { type: InputTypes.SELECT, name: "supplier", label: "Supplier", mode: "single", source: "async", loadOptions, required: true, placeholder: "A supplier that delivered goods" },
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true, placeholder: "For example, Volume rebate 2026" },
    { type: InputTypes.TEXT, name: "reference", label: "Agreement or letter number", required: true },
    { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", searchable: true, options: currencies.options, required: true },
    { type: InputTypes.DATE, name: "startDate", label: "First day", required: true }, { type: InputTypes.DATE, name: "endDate", label: "Last day", required: true },
    { type: InputTypes.SELECT, name: "items", label: "Items", mode: "multiple", source: "sync", options: items, required: countsQuantity({ measure, reward }), disabled: !supplier, placeholder: supplier ? "Everything this supplier delivers" : "Choose the supplier first", className: "md:col-span-2" },
    { type: InputTypes.SELECT, name: "measure", label: "The steps count", mode: "single", source: "sync", options: [...measures], required: true }, { type: InputTypes.SELECT, name: "reward", label: "A step gives", mode: "single", source: "sync", options: [...rewards], required: true },
    { type: InputTypes.SELECT, name: "scope", label: "A step reached counts for", mode: "single", source: "sync", options: [...scopes], required: true },
    { type: InputTypes.NUMBER, name: "growthBase", label: "Growth is counted from", min: 0, description: "Leave empty when there is no growth target." },
    { type: InputTypes.NUMBER, name: "claimDays", label: "Days to claim after the last day", min: 0, max: 365, required: true }, { type: InputTypes.NUMBER, name: "creditDays", label: "Days the supplier has to credit", min: 0, max: 365, required: true },
    { type: InputTypes.TEXTAREA, name: "notes", label: "Notes", rows: 2, className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.supplier || !values.currency || !values.startDate || !values.endDate) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.rebates, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceRebateAgreementRequest: { requestId, partyId: values.supplier.value, name: values.name, reference: values.reference, startDate: dateText(values.startDate), endDate: dateText(values.endDate),
      currencyId: values.currency.value, itemKeys: values.items.map((item) => item.value), measure: values.measure?.value === "0" ? 0 : 1, reward: values.reward?.value === "0" ? 0 : 1, scope: values.scope?.value === "0" ? 0 : 1, ...(values.growthBase === null ? {} : { growthBase: values.growthBase }),
      steps: values.steps.map((step) => ({ from: step.from ?? 0, reward: step.reward ?? 0 })), claimDays: values.claimDays, creditDays: values.creditDays, notes: values.notes } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Agreement sent for approval"); if (typeof result.data === "string") onSaved(result.data); else onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title="New rebate agreement" description="Another person approves it. After that its terms cannot change: a mistake is rejected, or ended and entered again." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading}
    message={message || currencies.error || (known.error ? apiErrorMessage(known.error) : "")} onSubmit={(event) => void submit(event)} onClose={onClose} footnote={<><EarlierPurchases company={company} form={form} /><StepsEditor form={form} /></>} />;
}
