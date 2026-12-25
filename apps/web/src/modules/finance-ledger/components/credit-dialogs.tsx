import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { InputTypes } from "@/shared/forms/input-types";
import type { WizardField } from "@/shared/forms/form-wizard";
import { useAskCreditLimitMutation, useAskCreditReleaseMutation } from "../api/credit-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { daysAgo, limitFormSchema, releaseFormSchema, type CreditCustomer, type LimitFormValues, type ReleaseFormValues } from "../lib/credit";
import { currencyName, dateText, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { SaveDialog } from "./credit-form";

/** A new limit of one customer. The old one counts until its first day. */
export function LimitDialog({ company, customer, onClose }: { company: LedgerCompany; customer: CreditCustomer; onClose: () => void }) {
  const [ask] = useAskCreditLimitMutation(); const currencies = useLedgerCurrencies(); const [requestId] = useState(() => crypto.randomUUID()); const { currency, limit } = customer.exposure;
  const form = useForm<LimitFormValues>({ resolver: zodResolver(limitFormSchema), defaultValues: { noLimit: false, amount: limit, currency: { value: currency.id, label: currencyName(currency) }, fromDate: new Date(), reason: "" } });
  const noLimit = useWatch({ control: form.control, name: "noLimit" });
  const fields: WizardField<LimitFormValues>[] = [
    { type: InputTypes.NUMBER, name: "amount", label: "Limit", min: 0, step: 0.01, disabled: noLimit, description: "The most this customer may owe in all." }, { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: currencies.options, required: true },
    { type: InputTypes.DATE, name: "fromDate", label: "First day", required: true }, { type: InputTypes.SWITCH, name: "noLimit", label: "No limit", description: "From this day the customer has no limit." },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, className: "md:col-span-2" },
  ];
  return <SaveDialog permissionKey={ledgerKeys.createLimit} title={`Credit limit of ${customer.name}`} description="It counts from its first day, once another person approves it." form={form} fields={fields} submitLabel="Send for approval" done="Limit sent for approval" problem={currencies.error} onClose={onClose}
    send={(values) => ask({ ...ledgerAudit.credit, companyId: company.id, domainEntitiesFinanceLedgerAskFinanceCreditLimitRequest: { requestId, partyId: customer.partyId, customerId: customer.partyId ? null : customer.customerId, fromDate: dateText(values.fromDate ?? new Date()), amount: values.noLimit ? null : values.amount, currencyId: values.currency?.value ?? "", reason: values.reason } })} />;
}

/** Lets goods leave for a customer on hold, until a day. */
export function ReleaseDialog({ company, partyId, name, currency, onClose }: { company: LedgerCompany; partyId: string; name: string; currency: CreditCustomer["exposure"]["currency"]; onClose: () => void }) {
  const [ask] = useAskCreditReleaseMutation(); const currencies = useLedgerCurrencies(); const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<ReleaseFormValues>({ resolver: zodResolver(releaseFormSchema), defaultValues: { untilDate: null, upTo: null, currency: { value: currency.id, label: currencyName(currency) }, reason: "" } });
  const fields: WizardField<ReleaseFormValues>[] = [
    { type: InputTypes.DATE, name: "untilDate", label: "Last day", required: true, minDate: daysAgo(0) },
    { type: InputTypes.NUMBER, name: "upTo", label: "Up to this much owed", min: 0, step: 0.01, placeholder: "Any amount", description: "Leave it empty for any amount." }, { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: currencies.options },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, className: "md:col-span-2" },
  ];
  return <SaveDialog permissionKey={ledgerKeys.createRelease} title={`Release ${name}`} description="Goods may leave for this customer until the last day, also while it is on hold." form={form} fields={fields} submitLabel="Ask for the release" done="Release asked for" problem={currencies.error} onClose={onClose}
    send={(values) => ask({ ...ledgerAudit.credit, companyId: company.id, domainEntitiesFinanceLedgerAskFinanceCreditReleaseRequest: { requestId, partyId, untilDate: dateText(values.untilDate ?? new Date()), upTo: values.upTo, currencyId: values.upTo === null ? null : values.currency?.value ?? null, reason: values.reason } })} />;
}
