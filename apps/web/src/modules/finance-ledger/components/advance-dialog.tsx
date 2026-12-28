import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useEmployeeLoader, useExpenseChoices } from "../hooks/use-expense-choices";
import { useCreateExpense } from "../hooks/use-expense-steps";
import { newAdvanceAccess } from "../lib/access";
import { advanceFormSchema, type AdvanceFormValues } from "../lib/expense-forms";
import { expenseKind } from "../lib/expenses";
import { currencyName, dateText, ledgerKeys, type LedgerCompany } from "../lib/ledger";

/** Asks for money before a cost is made. Another person approves it, and then somebody pays it out. */
export function AdvanceDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(newAdvanceAccess); const { has } = useAccess(); const others = has(ledgerKeys.enterForOthers);
  const create = useCreateExpense(company); const { choices, currencies, problem } = useExpenseChoices(company); const employees = useEmployeeLoader(company);
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<AdvanceFormValues>({ resolver: zodResolver(advanceFormSchema), defaultValues: { title: "", person: null, date: new Date(), amount: null, currency: { value: company.ledgerCurrency.id, label: currencyName(company.ledgerCurrency) }, dueDate: null } });
  const date = form.watch("date");
  const fields: WizardField<AdvanceFormValues>[] = [
    { type: InputTypes.TEXT, name: "title", label: "What it is for", required: true, className: "md:col-span-2" },
    ...(others ? [{ type: InputTypes.SELECT, name: "person", label: "Advance for", mode: "single", source: "async", loadOptions: employees, placeholder: choices?.me ? `Me, ${choices.me.name ?? ""}` : "Choose the employee", className: "md:col-span-2" } as const] : []),
    { type: InputTypes.NUMBER, name: "amount", label: "Amount", required: true, min: 0, step: 0.01 },
    { type: InputTypes.SELECT, name: "currency", label: "Currency", required: true, mode: "single", source: "sync", searchable: true, options: currencies, placeholder: "Choose a currency" },
    { type: InputTypes.DATE, name: "date", label: "Date", required: true, maxDate: new Date() },
    { type: InputTypes.DATE, name: "dueDate", label: "Account for it by", placeholder: "By the company's rule", ...(date ? { minDate: date } : {}) },
  ];
  const nobody = choices && !choices.me && !others ? "Your sign-in is not linked to an employee record. Ask Human Resources to link it." : "";
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date || !values.currency) return;
    if (choices && !choices.me && !values.person) { form.setError("person", { message: "Choose the employee" }); return; }
    setBusy(true); setMessage("");
    const result = await create(expenseKind.advance, { requestId, title: values.title, employeeId: values.person?.value ?? null, date: dateText(values.date), amount: values.amount, currencyId: values.currency.value, dueDate: values.dueDate ? dateText(values.dueDate) : null });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Advance sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed && !nobody} title="Ask for an advance" description="Money before a trip or purchase. Afterwards the person claims the costs from it and gives back what is left." form={form} fields={fields} submitLabel="Send for approval" busy={busy}
    message={message || nobody || (problem ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
