import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateLedgerRateMutation } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { currencyName, dateText, dayInBooks, ledgerAudit, ledgerKeys, rateFormSchema, rateText, type LedgerCompany, type RateFormValues } from "../lib/ledger";

/** A rate is entered the way people quote it: units of either currency for one unit of the other. */
export function RateDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createRate);
  const currencies = useLedgerCurrencies();
  const [create, creating] = useCreateLedgerRateMutation();
  const [message, setMessage] = useState("");
  const ledger = currencyName(company.ledgerCurrency);
  const form = useForm<RateFormValues>({ resolver: zodResolver(rateFormSchema), defaultValues: { currency: null, per: "ledger", rate: Number.NaN, date: dayInBooks(company), source: "" } });
  const [other, per, rate] = form.watch(["currency", "per", "rate"]);
  const otherName = other?.label ?? "the other currency";
  const [one, many] = per === "ledger" ? [ledger, otherName] : [otherName, ledger];
  const fields: WizardField<RateFormValues>[] = [
    { type: InputTypes.SELECT, name: "currency", label: "Other currency", mode: "single", source: "sync", options: currencies.options.filter((item) => item.value !== company.ledgerCurrency.id), required: true, placeholder: "Select a currency" },
    { type: InputTypes.RADIO, name: "per", label: "The rate is for", required: true, options: [{ value: "ledger", label: `1 ${ledger}` }, { value: "other", label: `1 ${otherName}` }] },
    { type: InputTypes.NUMBER, name: "rate", label: `How much for 1 ${one}`, min: 0, required: true },
    { type: InputTypes.DATE, name: "date", label: "Rate of", required: true },
    { type: InputTypes.TEXT, name: "source", label: "Source", required: true, placeholder: "For example, the central bank's mid rate" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.currency || !values.date) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.rates, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceRateRequest: {
      ...(values.per === "ledger" ? { baseCurrencyId: company.ledgerCurrency.id, quoteCurrencyId: values.currency.value } : { baseCurrencyId: values.currency.value, quoteCurrencyId: company.ledgerCurrency.id }),
      rate: values.rate, date: dateText(values.date), source: values.source } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Rate sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New exchange rate" description="Another person approves it before entries can use it." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading}
    message={message || (currencies.error ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} footnote={other && rate > 0 ? <p className="rounded-md bg-muted p-2 text-sm">1 {one} = {rateText(rate)} {many}</p> : null} />;
}
