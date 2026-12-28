import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreatePettyCashBoxMutation, useEditPettyCashBoxMutation, usePettyCashKeepersQuery } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { boxFormSchema, type BoxFormValues } from "../lib/expense-forms";
import { optionSchema, type CashBox } from "../lib/expenses";
import { currencyName, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

export function BoxDialog({ company, box, onClose }: { company: LedgerCompany; box: CashBox | null; onClose: () => void }) {
  const permission = usePermissionAction(box ? ledgerKeys.editBox : ledgerKeys.createBox);
  const [create, creating] = useCreatePettyCashBoxMutation(); const [edit, editing] = useEditPettyCashBoxMutation(); const [message, setMessage] = useState("");
  const currencies = useLedgerCurrencies(); const people = usePettyCashKeepersQuery({ ...ledgerAudit.pettyCash, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const keepers = useMemo(() => { const parsed = optionSchema.array().safeParse(people.currentData ?? []); return (parsed.success ? parsed.data : []).map((item) => ({ value: item.id, label: item.name ?? "" })); }, [people.currentData]);
  const form = useForm<BoxFormValues>({ resolver: zodResolver(boxFormSchema), defaultValues: { name: box?.name ?? "", currency: { value: box?.currency.id ?? company.ledgerCurrency.id, label: currencyName(box?.currency ?? company.ledgerCurrency) }, keeper: box ? { value: box.keeperId, label: box.keeper ?? "" } : null,
    fixedAmount: box?.fixedAmount ?? null, isClosed: box?.isClosed ?? false } });
  const fields: WizardField<BoxFormValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true },
    { type: InputTypes.SELECT, name: "keeper", label: "Keeper", required: true, mode: "single", source: "sync", searchable: true, options: keepers, placeholder: "Choose who keeps it", description: "Cannot approve what is done with the box." },
    { type: InputTypes.SELECT, name: "currency", label: "Currency", required: true, mode: "single", source: "sync", searchable: true, options: currencies.options, placeholder: "Choose a currency", disabled: box !== null },
    { type: InputTypes.NUMBER, name: "fixedAmount", label: "Fixed amount", required: true, min: 0, step: 0.01, description: "What the box holds after a top-up. The limit for one payment is under Rules in Expense setup." },
    ...(box ? [{ type: InputTypes.SWITCH, name: "isClosed", label: "Closed", description: "Only an empty box can be closed." } as const] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const base = { ...ledgerAudit.pettyCash, companyId: company.id }; const body = { name: values.name, currencyId: values.currency?.value ?? "", keeperId: values.keeper?.value ?? "", fixedAmount: values.fixedAmount ?? 0, isClosed: values.isClosed, version: box?.version ?? 0 };
    const result = box ? await edit({ ...base, id: box.id, domainEntitiesFinanceLedgerSaveFinancePettyCashBoxRequest: body }) : await create({ ...base, domainEntitiesFinanceLedgerSaveFinancePettyCashBoxRequest: body });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(box ? "Box saved" : "Box added. Top it up to put cash into it."); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={box ? `Edit ${box.name}` : "New petty cash box"} description="A box holds one currency and has one keeper." form={form} fields={fields} submitLabel="Save" busy={creating.isLoading || editing.isLoading}
    message={message || (people.error ? apiErrorMessage(people.error) : currencies.error ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
