import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useAskForExpenseSettingsMutation } from "../api/ledger-api";
import type { CashBox, ExpenseAccount, ExpenseType } from "../lib/expenses";
import { isUsual, mostDaysAllowed, rulesFormSchema, type RulesChange, type RulesFormValues } from "../lib/expense-rules";
import { currencyName, dateText, ledgerAudit, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { ProblemNote } from "./ledger-frame";

type Fields = readonly WizardField<RulesFormValues>[];
const accountant = "Confirm it with your accountant.";

function Section({ title, note, form, fields }: { title: string; note?: string; form: UseFormReturn<RulesFormValues>; fields: Fields }) {
  return <section aria-label={title} className="rounded-lg border bg-card p-4"><h2 className="text-sm font-medium">{title}</h2>{note ? <p className="text-sm text-muted-foreground">{note}</p> : null}<FormWizard form={form} fields={[...fields]} className="mt-3 md:grid-cols-2 lg:grid-cols-3" /></section>;
}

interface RulesFormProps { company: LedgerCompany; start: RulesChange; accounts: readonly ExpenseAccount[]; types: readonly ExpenseType[]; boxes: readonly CashBox[]; locked: boolean }

/** Every rule of a company in one form. What is sent is a whole new set of rules from a day on. */
export function RulesForm({ company, start, accounts, types, boxes, locked }: RulesFormProps) {
  const permission = usePermissionAction(ledgerKeys.editExpenseRules); const [ask, asking] = useAskForExpenseSettingsMutation(); const [message, setMessage] = useState(""); const currency = currencyName(company.ledgerCurrency); const disabled = !permission.allowed || locked;
  const options = accounts.filter((item) => item.type === 3 || item.type === 4).map((item) => ({ value: item.id, label: item.name })); const usual = isUsual(start);
  const today = localDay(dateText(new Date())); const first = usual ? null : localDay(start.fromDate) > today ? localDay(start.fromDate) : today;
  const open = types.filter((item) => !item.isClosed); const kept = boxes.filter((item) => !item.isClosed);
  const limits = Object.fromEntries([...open, ...kept].map(({ id }) => { const known = start.limits.find((item) => item.of === id); return [id, { one: known?.one ?? null, month: known?.month ?? null }]; }));
  const form = useForm<RulesFormValues>({ resolver: zodResolver(rulesFormSchema), defaultValues: { receiptFrom: start.receiptFrom, oldestDays: start.oldestDays, advanceDays: start.advanceDays, longestAdvanceDays: start.longestAdvanceDays, reminderDays: start.reminderDays, longestTripDays: start.longestTripDays, longestBillDays: start.longestBillDays,
    mostSpreadMonths: start.mostSpreadMonths, advanceLimit: start.advanceLimit, assetFrom: start.assetFrom, advanceRate: start.advanceRate === 1 ? "1" : "0", differences: start.cashDifferenceAccountId ? { value: start.cashDifferenceAccountId, label: start.cashDifferenceAccount ?? "The account chosen before" } : null, limits, fromDate: first ?? today, reason: "" } });
  const days = (name: "oldestDays" | "advanceDays" | "longestAdvanceDays" | "reminderDays" | "longestTripDays" | "longestBillDays", label: string, description: string, max = mostDaysAllowed) => ({ type: InputTypes.NUMBER, name, label, required: true, min: 1, max, step: 1, disabled, description }) as const;
  const most = (name: "advanceLimit" | "assetFrom" | `limits.${string}.one` | `limits.${string}.month`, label: string, placeholder = "No limit", description?: string) => ({ type: InputTypes.NUMBER, name, label, min: 0, step: 0.01, placeholder, disabled, ...(description ? { description } : {}) }) as const;
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.fromDate) return;
    setMessage("");
    const { differences, advanceRate, limits: given, fromDate, reason, ...rest } = values;
    // A limit this person cannot see, such as that of a box, stays as it was.
    const all = [...start.limits.filter((item) => !given[item.of]), ...Object.entries(given).filter(([, item]) => item.one !== null || item.month !== null).map(([of, item]) => ({ of, ...item }))];
    const result = await ask({ ...ledgerAudit.expenseSetup, companyId: company.id, domainEntitiesFinanceLedgerFinanceExpenseSettingsDto: { ...rest, advanceRate: advanceRate === "1" ? 1 : 0, cashDifferenceAccountId: differences?.value ?? null, limits: all, fromDate: dateText(fromDate), reason: reason || null, basedOn: usual ? null : start.id } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Change sent for approval");
  });
  return <form noValidate aria-label="Expense rules" onSubmit={(event) => void submit(event)} className="space-y-4">
    <Section title="Costs and receipts" form={form} fields={[
      { type: InputTypes.NUMBER, name: "receiptFrom", label: `Receipt needed from (${currency})`, required: true, min: 0, step: 0.01, disabled, description: "A missing receipt of this amount or more warns the approver. 0 means every cost." },
      days("oldestDays", "Oldest cost, in days", "An older cost warns the approver."), days("longestTripDays", "Longest trip, in days", "One travel allowance cannot cover more.")]} />
    <Section title="Advances to staff" form={form} fields={[
      most("advanceLimit", `Most for one advance (${currency})`, "No limit", "Empty means no limit. A larger advance warns the approver."), days("advanceDays", "Days to account for an advance", "Used when the request names no day."), days("longestAdvanceDays", "Longest time to account, in days", "Nobody can be given more."),
      days("reminderDays", "Days between reminders", "Sent to the person while an advance is late.", 366),
      { type: InputTypes.RADIO, name: "advanceRate", label: "Costs paid from an advance in another currency", required: true, disabled, className: "md:col-span-2", options: [{ value: "0", label: "Keep the exchange rate of the advance" }, { value: "1", label: "Take the rate of the day of the claim, and book the difference" }], description: accountant }]} />
    <Section title="Bills, petty cash and assets" form={form} fields={[
      days("longestBillDays", "Latest day a bill is due, in days", "Counted from the date of the bill."), { type: InputTypes.NUMBER, name: "mostSpreadMonths", label: "Longest time to spread a cost, in months", required: true, min: 2, max: 600, step: 1, disabled, description: "For costs paid ahead, such as insurance." },
      { type: InputTypes.SELECT, name: "differences", label: "Petty cash differences go to", mode: "single", source: "sync", searchable: true, options, placeholder: "Not chosen yet", disabled, description: "A count with a difference cannot be booked without it." },
      most("assetFrom", `Smallest project asset (${currency})`, "No smallest amount", `Empty means no smallest amount. Making a project that cost less an asset warns the approver. ${accountant}`)]} />
    {open.length ? <Section title={`Limits for each type of expense (${currency})`} note="An empty limit means no limit. Going over one warns the approver." form={form} fields={open.flatMap(({ id, name }) => [{ ...most(`limits.${id}.one`, `${name}, one cost`), className: "lg:col-start-1" }, most(`limits.${id}.month`, `${name}, one person in a month`)])} /> : null}
    {kept.length ? <Section title="Limits for each petty cash box" note="An empty limit means no limit. The fixed amount of a box is on the Petty cash page." form={form} fields={kept.map((box) => most(`limits.${box.id}.one`, `${box.name}, one payment (${currencyName(box.currency)})`))} /> : null}
    {disabled ? null : <Section title="Send the change" note="Another person approves it. Days before it keep the old rules." form={form} fields={[
      { type: InputTypes.DATE, name: "fromDate", label: "Counts from", required: true, ...(first ? { minDate: first } : {}) }, { type: InputTypes.TEXT, name: "reason", label: "Why the rules change", className: "lg:col-span-2" }]} />}
    {message ? <ProblemNote message={message} /> : null}
    {permission.allowed ? locked ? null : <div className="flex justify-end"><Button type="submit" disabled={asking.isLoading}>{asking.isLoading ? <><Spinner />Sending…</> : "Send for approval"}</Button></div> : <p className="text-sm text-muted-foreground">You can read these rules but not change them.</p>}
  </form>;
}
