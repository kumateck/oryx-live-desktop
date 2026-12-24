import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreatePostingRuleMutation, useFactTypesQuery } from "../api/ledger-api";
import { amountLabel, factTypeLabel, factTypeNumber, factTypeSchema, roleOptions, ruleFormSchema, type PostingRule, type RuleFormValues } from "../lib/facts";
import { dateText, dayInBooks, ledgerAudit, ledgerKeys, localDay, roleLabel, roleNumber, type LedgerCompany } from "../lib/ledger";

/** An amount belongs to one kind of fact. After the kind changes, only the choice there is one of stays filled in. */
const amountFor = (name: string, amounts: readonly string[]) => amounts.includes(name) ? name : amounts.length === 1 ? amounts[0] ?? "" : "";
type LineChoice = { value: string; label: string };

function Choice({ label, value, options, placeholder, invalid, onChange }: { label: string; value: string; options: readonly LineChoice[]; placeholder: string; invalid: boolean; onChange: (value: string) => void }) {
  return <Select value={value} onValueChange={onChange}><SelectTrigger size="sm" className="w-full min-w-0" aria-label={label} aria-invalid={invalid}><SelectValue placeholder={placeholder} /></SelectTrigger>
    <SelectContent>{options.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select>;
}

function RuleLinesEditor({ form, amounts }: { form: UseFormReturn<RuleFormValues>; amounts: readonly string[] }) {
  const lines = useFieldArray({ control: form.control, name: "lines", keyName: "rowId" });
  const values = form.watch("lines"); const errors = form.formState.errors.lines;
  const change = { shouldDirty: true, shouldValidate: form.formState.isSubmitted } as const;
  const amountOptions = amounts.map((name) => ({ value: name, label: amountLabel(name) }));
  return <section aria-label="Lines" className="space-y-2">
    <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-medium">Lines</h3><Button type="button" size="sm" variant="outline" disabled={!amounts.length} onClick={() => lines.append({ side: "1", role: "", amount: "" })}><Plus />Add line</Button></div>
    {amounts.length ? lines.fields.map((row, index) => {
      const line = values[index]; if (!line) return null;
      const problem = errors?.[index]; const why = problem?.role?.message ?? problem?.amount?.message;
      return <div key={row.rowId}><div className="grid grid-cols-[6.5rem_minmax(0,1fr)_minmax(0,10rem)_2rem] items-center gap-2">
        <Choice label={`Side for line ${index + 1}`} value={line.side} placeholder="Side" invalid={false} options={[{ value: "0", label: "Debit" }, { value: "1", label: "Credit" }]} onChange={(value) => form.setValue(`lines.${index}.side`, value === "1" ? "1" : "0", change)} />
        <Choice label={`Account use for line ${index + 1}`} value={line.role} placeholder="Account use" invalid={Boolean(problem?.role)} options={roleOptions} onChange={(value) => form.setValue(`lines.${index}.role`, value, change)} />
        <Choice label={`Amount for line ${index + 1}`} value={amountFor(line.amount, amounts)} placeholder="Amount" invalid={Boolean(problem?.amount)} options={amountOptions} onChange={(value) => form.setValue(`lines.${index}.amount`, value, change)} />
        <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove line ${index + 1}`} disabled={lines.fields.length <= 2} onClick={() => lines.remove(index)}><Trash2 /></Button></div>
        {why ? <p role="alert" className="text-xs text-destructive">{why}</p> : null}</div>;
    }) : <p className="text-sm text-muted-foreground">Choose what the rule is for first.</p>}
    {errors?.message ?? errors?.root?.message ? <p role="alert" className="text-sm text-destructive">{errors?.message ?? errors?.root?.message}</p> : null}
  </section>;
}

/** Prepares a rule, or the next version of one. The server refuses a rule that could never balance. */
export function RuleDialog({ company, from, onClose }: { company: LedgerCompany; from: PostingRule | null; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createRule);
  const query = useFactTypesQuery(ledgerAudit.rules);
  const [create, creating] = useCreatePostingRuleMutation();
  const [message, setMessage] = useState("");
  const types = useMemo(() => { const parsed = factTypeSchema.array().safeParse(query.data ?? []); return parsed.success ? parsed.data : []; }, [query.data]);
  const form = useForm<RuleFormValues>({ resolver: zodResolver(ruleFormSchema), defaultValues: {
    type: from ? { value: String(from.type), label: factTypeLabel(from.type) } : null, fromDate: dayInBooks(company), difference: from?.differenceRole != null ? { value: String(from.differenceRole), label: roleLabel(from.differenceRole) } : null,
    lines: from ? from.lines.map((line) => ({ side: line.side === 0 ? "0" : "1", role: String(line.role), amount: line.amount })) : [{ side: "0", role: "", amount: "" }, { side: "1", role: "", amount: "" }] } });
  const picked = form.watch("type");
  const amounts = types.find((item) => String(item.type) === picked?.value)?.amounts ?? [];
  const fields: WizardField<RuleFormValues>[] = [
    { type: InputTypes.SELECT, name: "type", label: "When this happens", mode: "single", source: "sync", required: true, disabled: Boolean(from), options: types.map((item) => ({ value: String(item.type), label: factTypeLabel(item.type) })), placeholder: "Choose what happened" },
    { type: InputTypes.DATE, name: "fromDate", label: "Used for facts dated from", required: true, minDate: localDay(company.firstDate) },
    { type: InputTypes.SELECT, name: "difference", label: "Where a difference goes", mode: "single", source: "sync", options: roleOptions, placeholder: "Nowhere, both sides must agree" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const type = factTypeNumber(values.type?.value); const difference = roleNumber(values.difference?.value);
    if (type === undefined || !values.fromDate) return;
    const lines = values.lines.flatMap((line) => { const role = roleNumber(line.role); return role === undefined ? [] : [{ side: line.side === "0" ? 0 as const : 1 as const, role, amount: amountFor(line.amount, amounts) }]; });
    const empty = lines.findIndex((line) => !line.amount);
    if (empty >= 0) { form.setError(`lines.${empty}.amount`, { message: "Choose the amount" }); return; }
    setMessage("");
    const result = await create({ ...ledgerAudit.rules, companyId: company.id, domainEntitiesFinanceLedgerCreateFinancePostingRuleRequest: { type, fromDate: dateText(values.fromDate),
      lines, ...(difference === undefined ? {} : { differenceRole: difference }) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Posting rule sent for approval"); onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title={from ? `Next version: ${factTypeLabel(from.type)}` : "New posting rule"} description="Another person approves it before ORYX uses it. Entries already posted do not change." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading}
    message={message || (query.error ? apiErrorMessage(query.error) : "")} onSubmit={(event) => void submit(event)} onClose={onClose} footnote={<RuleLinesEditor form={form} amounts={amounts} />} />;
}
