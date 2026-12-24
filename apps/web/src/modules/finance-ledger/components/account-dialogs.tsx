import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { ConfirmActionDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCloseLedgerAccountMutation, useCreateLedgerAccountMutation, useRenameLedgerAccountMutation, useSetLedgerAccountRoleMutation } from "../api/ledger-api";
import { accountFormSchema, accountNameSchema, accountRoles, accountRoleSchema, accountTypes, ledgerAudit, ledgerKeys, type AccountFormValues, type LedgerAccount, type LedgerCompany } from "../lib/ledger";

const newFields: readonly WizardField<AccountFormValues>[] = [
  { type: InputTypes.TEXT, name: "number", label: "Number", required: true, description: "This cannot change later." },
  { type: InputTypes.SELECT, name: "type", label: "Type", mode: "single", source: "sync", options: accountTypes, required: true, placeholder: "Select a type", description: "This cannot change later." },
  { type: InputTypes.TEXT, name: "name", label: "Name", required: true, className: "md:col-span-2" },
];

export function NewAccountDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createAccount);
  const [create, creating] = useCreateLedgerAccountMutation();
  const [message, setMessage] = useState("");
  const form = useForm<AccountFormValues>({ resolver: zodResolver(accountFormSchema), defaultValues: { number: "", name: "", type: null } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const type = ([0, 1, 2, 3, 4] as const).find((item) => String(item) === values.type?.value); if (type === undefined) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.accounts, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceAccountRequest: { number: values.number, name: values.name, type } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Account created"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New account" description={`An account in the books of ${company.legalName}.`} form={form} fields={newFields} submitLabel="Create account"
    busy={creating.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

type NameValues = z.infer<typeof accountNameSchema>;
const nameFields: readonly WizardField<NameValues>[] = [{ type: InputTypes.TEXT, name: "name", label: "Name", required: true }];
export function RenameAccountDialog({ company, account, onClose }: { company: LedgerCompany; account: LedgerAccount; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editAccount);
  const [rename, renaming] = useRenameLedgerAccountMutation();
  const [message, setMessage] = useState("");
  const form = useForm<NameValues>({ resolver: zodResolver(accountNameSchema), defaultValues: { name: account.name } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await rename({ ...ledgerAudit.accounts, companyId: company.id, id: account.id, domainEntitiesFinanceLedgerEditFinanceAccountRequest: { name: values.name, version: account.version } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Account renamed"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Rename account ${account.number}`} description="Entries already posted show the new name too." form={form} fields={nameFields} columns="" submitLabel="Save name"
    busy={renaming.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

type RoleValues = z.infer<typeof accountRoleSchema>;
const roleFields: readonly WizardField<RoleValues>[] = [{ type: InputTypes.SELECT, name: "role", label: "Used for", mode: "single", source: "sync", searchable: true, options: accountRoles, placeholder: "Nothing in particular" }];
const roleNumbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] as const;
export function RoleDialog({ company, account, onClose }: { company: LedgerCompany; account: LedgerAccount; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editRoles);
  const [save, saving] = useSetLedgerAccountRoleMutation();
  const [message, setMessage] = useState("");
  const form = useForm<RoleValues>({ resolver: zodResolver(accountRoleSchema), defaultValues: { role: accountRoles.find((item) => item.value === String(account.role)) ?? null } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const role = roleNumbers.find((item) => String(item) === values.role?.value);
    setMessage("");
    const result = await save({ ...ledgerAudit.accounts, companyId: company.id, id: account.id, domainEntitiesFinanceLedgerSetFinanceAccountRoleRequest: { version: account.version, ...(role === undefined ? {} : { role }) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Account use saved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`What ${account.number} ${account.name} is used for`} description="ORYX will find the account by its use when it writes entries by itself. Each use belongs to one account." form={form} fields={roleFields} columns=""
    submitLabel="Save" busy={saving.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function CloseAccountDialog({ company, account, onClose }: { company: LedgerCompany; account: LedgerAccount; onClose: () => void }) {
  const [close] = useCloseLedgerAccountMutation();
  return <ConfirmActionDialog title={`Close account ${account.number}?`} description={`${account.name} takes no more entries. Its history stays. It cannot be opened again in this version.`} confirmLabel="Close account" busyLabel="Closing…"
    require={ledgerKeys.closeAccount} onClose={onClose} onConfirm={async () => {
      const result = await close({ ...ledgerAudit.accounts, companyId: company.id, id: account.id, domainEntitiesFinanceLedgerCloseFinanceAccountRequest: { version: account.version } });
      if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Account closed"); return null;
    }} />;
}
