import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useSavePayItemMutation } from "../api/ledger-api";
import { ledgerAudit, ledgerKeys, roleLabel, type LedgerCompany } from "../lib/ledger";
import { accountName, debtUse, debtUseOptions, isLoan, payItemFormSchema, payItemKind, payItemKindLabel, payItemKinds, type PayItem, type PayItemFormValues, type PayrollSetup } from "../lib/payroll";

/** One line of a payroll. Its code and kind are fixed once made, because sheets and earlier payrolls use them. */
export function PayItemDialog({ company, setup, item, onClose }: { company: LedgerCompany; setup: PayrollSetup; item: PayItem | null; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editPayrollSetup); const [save, saving] = useSavePayItemMutation(); const [message, setMessage] = useState("");
  const form = useForm<PayItemFormValues>({ resolver: zodResolver(payItemFormSchema), defaultValues: { code: item?.code ?? "", name: item?.name ?? "", kind: item ? { value: String(item.kind), label: payItemKindLabel(item.kind) } : null, use: item?.use != null ? { value: String(item.use), label: roleLabel(item.use) } : null,
    body: item?.body ?? "", dueDay: item?.dueDay ?? null, account: item?.accountId ? { value: item.accountId, label: accountName(setup, item.accountId) } : null, isClosed: item?.isClosed ?? false } });
  const [kind, use] = form.watch(["kind", "use"]); const chosenKind = kind ? Number(kind.value) : null; const owed = chosenKind !== null && chosenKind !== payItemKind.pay; const loan = isLoan(use?.value);
  const fields: WizardField<PayItemFormValues>[] = [
    { type: InputTypes.TEXT, name: "code", label: "Code on the sheet", required: true, disabled: Boolean(item) }, { type: InputTypes.TEXT, name: "name", label: "Name", required: true },
    { type: InputTypes.SELECT, name: "kind", label: "Kind", mode: "single", source: "sync", options: payItemKinds, required: true, disabled: Boolean(item), placeholder: "Pay, deduction or employer cost" },
    ...(owed ? [{ type: InputTypes.SELECT, name: "use", label: "Debt it makes", mode: "single", source: "sync", options: debtUseOptions(chosenKind), required: true, placeholder: "Choose the debt" } satisfies WizardField<PayItemFormValues>] : []),
    ...(owed && !loan ? [{ type: InputTypes.TEXT, name: "body", label: "Who is owed", required: true, placeholder: "For example, the tax authority" } satisfies WizardField<PayItemFormValues>,
      { type: InputTypes.NUMBER, name: "dueDay", label: "Due day of the next month", min: 1, max: 31, step: 1, description: "Empty takes the last day of that month." } satisfies WizardField<PayItemFormValues>] : []),
    ...(chosenKind !== null && chosenKind !== payItemKind.deduction ? [{ type: InputTypes.SELECT, name: "account", label: "Its own cost account", mode: "single", source: "sync", options: setup.accounts.map((account) => ({ value: account.id, label: `${account.number} ${account.name}` })), placeholder: "The accounts of the department", description: "Choose one only when this item never follows the department." } satisfies WizardField<PayItemFormValues>] : []),
    ...(item ? [{ type: InputTypes.CHECKBOX, name: "isClosed", label: "Closed, no longer used" } satisfies WizardField<PayItemFormValues>] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const number = Number(values.kind?.value); const debt = debtUse(values.use?.value); const day = values.dueDay !== null && Number.isFinite(values.dueDay) ? values.dueDay : null;
    setMessage("");
    const result = await save({ ...ledgerAudit.payrollSetup, companyId: company.id, domainEntitiesFinanceLedgerSaveFinancePayItemRequest: { ...(item ? { id: item.id, version: item.version } : {}), code: values.code, name: values.name, kind: number === payItemKind.pay ? 0 : number === payItemKind.deduction ? 1 : 2,
      ...(number !== payItemKind.pay && debt !== undefined ? { use: debt, body: isLoan(String(debt)) ? null : values.body, dueDay: isLoan(String(debt)) ? null : day } : {}), accountId: number === payItemKind.deduction ? null : values.account?.value ?? null, isClosed: values.isClosed } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Pay item saved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={item ? `Edit ${item.name}` : "New pay item"} description="Pay is a cost. A deduction is taken off pay and owed to someone. An employer cost comes on top of pay." form={form} fields={fields} submitLabel="Save" busy={saving.isLoading}
    message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
