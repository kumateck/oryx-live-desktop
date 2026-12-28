import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateStaffProvisionMutation } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { currencyName, dateText, dayInBooks, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { provisionFormSchema, provisionKinds, type ProvisionFormValues } from "../lib/payroll";

/** The whole amount owed on a day, not the change. The server works out the change when it posts. */
export function StaffProvisionDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createProvision); const currencies = useLedgerCurrencies(); const [create, creating] = useCreateStaffProvisionMutation();
  const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<ProvisionFormValues>({ resolver: zodResolver(provisionFormSchema), defaultValues: { kind: null, date: dayInBooks(company), currency: { value: company.ledgerCurrency.id, label: currencyName(company.ledgerCurrency) }, amount: Number.NaN, people: Number.NaN, basis: "" } });
  const fields: WizardField<ProvisionFormValues>[] = [
    { type: InputTypes.SELECT, name: "kind", label: "For", mode: "single", source: "sync", options: [...provisionKinds], required: true, placeholder: "Leave or end of service" }, { type: InputTypes.DATE, name: "date", label: "Owed on", required: true },
    { type: InputTypes.NUMBER, name: "amount", label: "Owed in all on that day", min: 0, required: true, description: "The whole amount, not the change." }, { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: currencies.options, required: true },
    { type: InputTypes.NUMBER, name: "people", label: "People it covers", min: 1, step: 1, required: true }, { type: InputTypes.TEXTAREA, name: "basis", label: "How it was worked out", required: true, placeholder: "For example, days not taken at daily pay", className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.kind || !values.date || !values.currency) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.provisions, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceStaffProvisionRequest: { requestId, kind: values.kind.value === "0" ? 0 : 1, date: dateText(values.date), currencyId: values.currency.value, amount: values.amount, people: values.people, basis: values.basis } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Amount sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New amount owed to staff" description="A total for all staff it covers. Never enter what one person is owed." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading} message={message || (currencies.error ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
