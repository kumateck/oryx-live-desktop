import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateLedgerEntryMutation, useLedgerAccountsQuery } from "../api/ledger-api";
import { useCostCentres } from "../hooks/use-cost-centres";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { accountSchema, dateText, dayInBooks, entryFormSchema, entryPath, ledgerAudit, ledgerKeys, ledgerPath, localDay, type EntryFormValues, type LedgerCompany } from "../lib/ledger";
import { EntryLinesEditor } from "./entry-lines-editor";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

function EntryForm({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate();
  const { has } = useAccess();
  const permission = usePermissionAction(ledgerKeys.createEntry);
  const accountsQuery = useLedgerAccountsQuery({ ...ledgerAudit.accounts, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const currencies = useLedgerCurrencies(); const centres = useCostCentres(company);
  const [create, creating] = useCreateLedgerEntryMutation();
  const [message, setMessage] = useState("");
  // One number per form: sending it again after a lost answer finds the entry already made instead of making another.
  const [requestId] = useState(() => crypto.randomUUID());
  const accounts = useMemo(() => {
    const parsed = accountSchema.array().safeParse(accountsQuery.currentData ?? []);
    return (parsed.success ? parsed.data : []).filter((account) => !account.isClosed).map((account) => ({ value: account.id, label: `${account.number} ${account.name}`, named: account.control !== null, needsCentre: account.needsCostCentre }));
  }, [accountsQuery.currentData]);
  const line = (side: "0" | "1") => ({ account: null, side, currencyId: company.ledgerCurrency.id, amount: null, note: "", named: false, party: null, document: "", dueDate: null, centre: null, needsCentre: false });
  const form = useForm<EntryFormValues>({ resolver: zodResolver(entryFormSchema), defaultValues: { date: dayInBooks(company), reason: "", lines: [line("0"), line("1")] } });
  const fields: WizardField<EntryFormValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "Date", required: true, minDate: localDay(company.firstDate), maxDate: localDay(company.lastDate) },
    { type: InputTypes.TEXT, name: "reason", label: "What it is for", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.entries, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceEntryRequest: { requestId, date: dateText(values.date), reason: values.reason,
      lines: values.lines.map((item) => ({ accountId: item.account?.value ?? "", side: item.side === "0" ? 0 : 1, currencyId: item.currencyId, amount: item.amount ?? 0, note: item.note || null, ...(item.named ? { partyId: item.party?.value ?? null, document: item.document || null, dueDate: item.dueDate ? dateText(item.dueDate) : null } : { costCentreId: item.centre?.value ?? null }) })) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Entry sent for approval");
    void navigate(has(ledgerKeys.viewEntries) && typeof result.data === "string" ? entryPath(result.data, company.id) : ledgerPath("", company.id));
  });
  return <form noValidate aria-label="New entry" onSubmit={(event) => void submit(event)} className="min-h-0 flex-1 space-y-4 overflow-y-auto">
    <section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={fields} className="md:grid-cols-2" /></section>
    {accountsQuery.error ? <ProblemNote message={apiErrorMessage(accountsQuery.error)} onRetry={() => void accountsQuery.refetch()} /> : null}
    {currencies.error ? <ProblemNote message={currencies.error} /> : null}
    <EntryLinesEditor form={form} company={company} accounts={accounts} centres={centres} currencies={currencies.options} ledgerCurrency={company.ledgerCurrency} newLine={line} />
    {message ? <ProblemNote message={message} /> : null}
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={creating.isLoading} onClick={() => void navigate(-1)}>Cancel</Button>
      <Button type="submit" disabled={creating.isLoading || !permission.allowed}>{creating.isLoading ? <><Spinner />Sending…</> : "Send for approval"}</Button></div>
  </form>;
}

export function EntryFormPage() {
  return <LedgerFrame title="New entry" description="Debits must equal credits in the currency the books are kept in. Another person approves the entry before it is posted.">
    {(company) => <EntryForm key={company.id} company={company} />}
  </LedgerFrame>;
}
