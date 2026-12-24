import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateLedgerCompanyMutation } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { companyFormSchema, ledgerAudit, ledgerKeys, type CompanyFormValues } from "../lib/ledger";

export function CompanyDialog({ onClose }: { onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createCompany);
  const currencies = useLedgerCurrencies();
  const [create, creating] = useCreateLedgerCompanyMutation();
  const [message, setMessage] = useState("");
  const form = useForm<CompanyFormValues>({ resolver: zodResolver(companyFormSchema), defaultValues: { legalName: "", currency: null, start: `${new Date().getFullYear()}-01` } });
  const fields: WizardField<CompanyFormValues>[] = [
    { type: InputTypes.TEXT, name: "legalName", label: "Legal name", required: true, className: "md:col-span-2" },
    { type: InputTypes.SELECT, name: "currency", label: "Books kept in", mode: "single", source: "sync", options: currencies.options, required: true, placeholder: "Select a currency", description: "This cannot change later." },
    { type: InputTypes.MONTH, name: "start", label: "Financial year starts", required: true, description: "Twelve monthly periods are made from here." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.currency) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.companies, domainEntitiesFinanceLedgerCreateFinanceCompanyRequest: { legalName: values.legalName, ledgerCurrencyId: values.currency.value, kind: 0, yearStart: `${values.start.slice(0, 7)}-01` } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Practice company created");
    onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New practice company" description="A place to try the ledger. You are given access to it; add others afterwards." form={form} fields={fields}
    submitLabel="Create company" busy={creating.isLoading} message={message || (currencies.error ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
