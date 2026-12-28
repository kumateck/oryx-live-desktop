import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateGroupRateMutation, useSetGroupInflationMutation } from "../api/group-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { groupRateFormSchema, inflationFormSchema, lastMonthEnd, monthStart, rateKinds, type FinanceGroup, type GroupRateFormValues, type InflationFormValues } from "../lib/groups";
import { currencyName, dateText, ledgerAudit, ledgerKeys } from "../lib/ledger";
import { ProblemNote } from "./ledger-frame";

/** A rate between the group's currency and another one, for a day or as the average of a month. */
export function GroupRateDialog({ group, onClose }: { group: FinanceGroup; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createGroupRate); const currencies = useLedgerCurrencies(); const [create, creating] = useCreateGroupRateMutation(); const [message, setMessage] = useState("");
  const form = useForm<GroupRateFormValues>({ resolver: zodResolver(groupRateFormSchema), defaultValues: { kind: { ...rateKinds[0] }, currency: null, per: "group", rate: Number.NaN, date: lastMonthEnd(), month: "", source: "" } });
  const [kind, currency] = form.watch(["kind", "currency"]); const own = currencyName(group.currency); const other = currency?.label ?? "the other currency";
  const fields: WizardField<GroupRateFormValues>[] = [
    { type: InputTypes.SELECT, name: "kind", label: "Rate", mode: "single", source: "sync", options: [...rateKinds], required: true },
    kind?.value === "1" ? { type: InputTypes.MONTH, name: "month", label: "Month", required: true } : { type: InputTypes.DATE, name: "date", label: "Day", required: true },
    { type: InputTypes.SELECT, name: "currency", label: "Other currency", mode: "single", source: "sync", options: currencies.options.filter((item) => item.value !== group.currency.id), required: true },
    { type: InputTypes.NUMBER, name: "rate", label: "Rate", min: 0, required: true }, { type: InputTypes.RADIO, name: "per", label: "The rate is", options: [{ value: "group", label: `${other} for 1 ${own}` }, { value: "other", label: currency ? `${own} for 1 ${other}` : `${own} for 1 unit of it` }], className: "md:col-span-2" },
    { type: InputTypes.TEXT, name: "source", label: "Where it comes from", required: true, className: "md:col-span-2", placeholder: "For example, the central bank" }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const average = values.kind?.value === "1"; const date = average ? monthStart(values.month) : values.date; if (!values.currency || !date) return;
    setMessage("");
    const [base, quote] = values.per === "group" ? [group.currency.id, values.currency.value] : [values.currency.value, group.currency.id];
    const result = await create({ ...ledgerAudit.groupRates, groupId: group.id, domainEntitiesFinanceLedgerCreateFinanceGroupRateRequest: { kind: average ? 1 : 0, date: dateText(date), baseCurrencyId: base, quoteCurrencyId: quote, rate: values.rate, source: values.source } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Rate sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New group rate" description="Another person approves it before combined statements use it." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} footnote={currencies.error ? <ProblemNote message={currencies.error} /> : null} />;
}

/** The accountant's yearly answer. A yes stops the figures, because such books need another method (IAS 29). */
export function InflationDialog({ group, onClose }: { group: FinanceGroup; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.decideInflation); const currencies = useLedgerCurrencies(); const [save, saving] = useSetGroupInflationMutation(); const [message, setMessage] = useState("");
  const form = useForm<InflationFormValues>({ resolver: zodResolver(inflationFormSchema), defaultValues: { currency: null, year: lastMonthEnd().getFullYear(), veryHigh: "no", reason: "" } });
  const fields: WizardField<InflationFormValues>[] = [
    { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: currencies.options.filter((item) => item.value !== group.currency.id), required: true }, { type: InputTypes.NUMBER, name: "year", label: "Year", min: 2000, max: 2100, required: true },
    { type: InputTypes.RADIO, name: "veryHigh", label: "Did it have very high inflation?", options: [{ value: "no", label: "No" }, { value: "yes", label: "Yes" }], className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "reason", label: "What the answer rests on", required: true, className: "md:col-span-2" }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.currency) return;
    setMessage("");
    const result = await save({ ...ledgerAudit.groupRates, groupId: group.id, domainEntitiesFinanceLedgerSetFinanceGroupInflationRequest: { currencyId: values.currency.value, year: values.year, veryHigh: values.veryHigh === "yes", reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Answer saved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Very high inflation" description="A decision of the accountant for each currency and year (IAS 29). ORYX cannot translate books in such a currency yet." form={form} fields={fields} submitLabel="Save answer" busy={saving.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} footnote={currencies.error ? <ProblemNote message={currencies.error} /> : null} />;
}
