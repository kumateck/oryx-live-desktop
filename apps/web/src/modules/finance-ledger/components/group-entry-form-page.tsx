import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm, type UseFormReturn } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateGroupEntryMutation, useGroupAccountsQuery } from "../api/group-api";
import { useRead } from "../hooks/use-read";
import { entryTarget, groupAccountSchema, groupEntryDifference, groupEntryFormSchema, groupLines, groupPath, lastMonthEnd, matchLabel, sides, type FinanceGroup, type GroupEntryFormValues } from "../lib/groups";
import { dateText, ledgerAudit, ledgerKeys } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { GroupFrame } from "./group-frame";
import { ProblemNote } from "./ledger-frame";

const newLine = (side: 0 | 1) => ({ account: null, side: { ...sides[side] }, amount: Number.NaN });

function Lines({ form, accounts, symbol }: { form: UseFormReturn<GroupEntryFormValues>; accounts: readonly SelectOption[]; symbol: string | null }) {
  const rows = useFieldArray({ control: form.control, name: "lines", keyName: "rowId" }); const difference = groupEntryDifference(form.watch("lines")); const wrong = form.formState.errors.lines; const empty = !form.watch("lines").some((line) => line.amount > 0);
  const fields = (index: number): WizardField<GroupEntryFormValues>[] => [{ type: InputTypes.SELECT, name: `lines.${index}.account`, label: "Account", mode: "single", source: "sync", options: accounts, required: true, className: "md:col-span-3" },
    { type: InputTypes.SELECT, name: `lines.${index}.side`, label: "Side", mode: "single", source: "sync", options: [...sides], required: true }, { type: InputTypes.NUMBER, name: `lines.${index}.amount`, label: "Amount", min: 0, required: true, className: "md:col-span-2" }];
  return <section aria-label="Lines" className="space-y-3 rounded-lg border bg-card p-4"><div className="flex items-center justify-between gap-2"><h2 className="font-semibold">Lines</h2><Button type="button" size="sm" variant="outline" onClick={() => rows.append(newLine(difference > 0 ? 1 : 0))}><Plus />Add line</Button></div>
    {rows.fields.map((row, index) => <div key={row.rowId} role="group" aria-label={`Line ${index + 1}`} className="flex items-start gap-2"><FormWizard form={form} fields={fields(index)} className="min-w-0 flex-1 md:grid-cols-6" /><Button type="button" size="icon-sm" variant="ghost" className="mt-6" aria-label={`Remove line ${index + 1}`} disabled={rows.fields.length <= 2} onClick={() => rows.remove(index)}><Trash2 /></Button></div>)}
    <p role="status" className="text-right text-sm">{empty ? "Enter the amounts" : difference === 0 ? "Debits equal credits" : <span className="text-destructive">{difference > 0 ? "Debits" : "Credits"} are higher by {statementAmount(Math.abs(difference), symbol)}</span>}</p>
    {wrong?.message ?? wrong?.root?.message ? <p role="alert" className="text-sm text-destructive">{wrong?.message ?? wrong?.root?.message}</p> : null}</section>;
}

function EntryForm({ group }: { group: FinanceGroup }) {
  const navigate = useNavigate(); const permission = usePermissionAction(ledgerKeys.createGroupEntry); const [create, creating] = useCreateGroupEntryMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const query = useGroupAccountsQuery({ ...ledgerAudit.groupAccounts, groupId: group.id }); const { data, problem } = useRead(query, groupAccountSchema.array(), "The group accounts could not be read.");
  const accounts = useMemo(() => [...groupLines, ...(data ?? []).map((item) => ({ value: item.id, label: matchLabel(item) }))], [data]);
  const form = useForm<GroupEntryFormValues>({ resolver: zodResolver(groupEntryFormSchema), defaultValues: { date: lastMonthEnd(), reason: "", company: null, lines: [newLine(0), newLine(1)] } });
  const fields: WizardField<GroupEntryFormValues>[] = [{ type: InputTypes.DATE, name: "date", label: "Date", required: true },
    { type: InputTypes.SELECT, name: "company", label: "Company whose result it changes", mode: "single", source: "sync", options: group.companies.flatMap((item) => item.companyId ? [{ value: item.companyId, label: item.name }] : []), placeholder: "None", description: "Its outside owners then take their part." },
    { type: InputTypes.TEXTAREA, name: "reason", label: "What it is for", required: true, className: "md:col-span-2" }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.groupEntries, groupId: group.id, domainEntitiesFinanceLedgerCreateFinanceGroupEntryRequest: { requestId, date: dateText(values.date), reason: values.reason, companyId: values.company?.value ?? null,
      lines: values.lines.map((line) => ({ ...entryTarget(line.account?.value ?? ""), debit: line.side?.value === "1" ? 0 : line.amount, credit: line.side?.value === "1" ? line.amount : 0 })) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Group entry sent for approval"); void navigate(groupPath("group-entries", group.id));
  });
  return <form noValidate aria-label="New group entry" onSubmit={(event) => void submit(event)} className="min-h-0 flex-1 space-y-4 overflow-y-auto"><section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={fields} className="md:grid-cols-2" /></section>
    {problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : null}<Lines form={form} accounts={accounts} symbol={group.currency.symbol} />{message ? <ProblemNote message={message} /> : null}
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={creating.isLoading} onClick={() => void navigate(-1)}>Cancel</Button><Button type="submit" disabled={creating.isLoading || !permission.allowed}>{creating.isLoading ? <><Spinner />Sending…</> : "Send for approval"}</Button></div></form>;
}

export function GroupEntryFormPage() {
  return <GroupFrame title="New group entry" description="It counts in every combined statement from its date on. Another person approves it first.">{(group) => <EntryForm key={group.id} group={group} />}</GroupFrame>;
}
