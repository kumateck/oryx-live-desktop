import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useSaveLedgerSettingsMutation } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { currencyName, ledgerAudit, ledgerKeys, type LedgerCompany, type LedgerCurrency } from "../lib/ledger";
import { costMethods } from "../lib/stock";
import { settingsFormSchema, type SettingsFormValues } from "../lib/setup";

const option = (currency: LedgerCurrency | null) => currency ? { value: currency.id, label: currencyName(currency) } : null;

export function SettingsDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editSettings);
  const currencies = useLedgerCurrencies();
  const [save, saving] = useSaveLedgerSettingsMutation();
  const [message, setMessage] = useState("");
  const form = useForm<SettingsFormValues>({ resolver: zodResolver(settingsFormSchema), defaultValues: { legalName: company.legalName, address: company.address ?? "", taxNumber: company.taxNumber ?? "",
    invoiceCurrency: option(company.invoiceCurrency), taxCurrency: option(company.taxCurrency), rateMaxAgeDays: company.rateMaxAgeDays, stockCostMethod: company.stockCostMethod === 1 ? "1" : "0" } });
  const fields: WizardField<SettingsFormValues>[] = [
    { type: InputTypes.TEXT, name: "legalName", label: "Legal name", required: true, className: "md:col-span-2" },
    { type: InputTypes.TEXTAREA, name: "address", label: "Address", className: "md:col-span-2" },
    { type: InputTypes.TEXT, name: "taxNumber", label: "Tax number" },
    { type: InputTypes.NUMBER, name: "rateMaxAgeDays", label: "Days a rate stays usable", required: true, description: "After this, entries wait for a newer rate." },
    { type: InputTypes.SELECT, name: "invoiceCurrency", label: "Invoice currency", mode: "single", source: "sync", options: currencies.options, placeholder: "Select a currency", description: "The usual currency of sales invoices." },
    { type: InputTypes.SELECT, name: "taxCurrency", label: "Tax currency", mode: "single", source: "sync", options: currencies.options, placeholder: "Select a currency", description: "The currency tax is worked out in." },
    ...(company.stockCostMethodFixed ? [] : [{ type: InputTypes.RADIO, name: "stockCostMethod", label: "What stock is worth", options: costMethods, className: "md:col-span-2", description: "It cannot change once goods have moved." } as const]),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await save({ ...ledgerAudit.companies, companyId: company.id, domainEntitiesFinanceLedgerEditFinanceCompanySettingsRequest: { legalName: values.legalName, address: values.address || null, taxNumber: values.taxNumber || null,
      invoiceCurrencyId: values.invoiceCurrency?.value ?? null, taxCurrencyId: values.taxCurrency?.value ?? null, rateMaxAgeDays: values.rateMaxAgeDays, ...(company.stockCostMethodFixed ? {} : { stockCostMethod: values.stockCostMethod === "1" ? 1 : 0 }), version: company.version } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Settings saved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Company settings" description="Invoices and other ORYX documents do not use them yet." form={form} fields={fields}
    submitLabel="Save settings" busy={saving.isLoading} message={message || (currencies.error ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
