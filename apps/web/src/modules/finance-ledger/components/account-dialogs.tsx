import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { ConfirmActionDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCloseLedgerAccountMutation, useCreateLedgerAccountMutation, useEditLedgerAccountMutation, useSetLedgerAccountRoleMutation } from "../api/ledger-api";
import { accountEditSchema, accountFormSchema, accountRoles, accountRoleSchema, accountTypes, groupNumber, groupOptions, ledgerAudit, ledgerKeys, roleNumber, type AccountEditValues, type AccountFormValues, type LedgerAccount, type LedgerCompany } from "../lib/ledger";

const newFields: readonly WizardField<AccountFormValues>[] = [
  { type: InputTypes.TEXT, name: "number", label: "Number", required: true, description: "This cannot change later." },
  { type: InputTypes.SELECT, name: "type", label: "Type", mode: "single", source: "sync", options: accountTypes, required: true, placeholder: "Select a type", description: "This cannot change later." },
  { type: InputTypes.TEXT, name: "name", label: "Name", required: true, className: "md:col-span-2" },
];
const placeField = (type: string | undefined): WizardField<AccountFormValues> => ({ type: InputTypes.SELECT, name: "group", label: "Place in the statements", mode: "single", source: "sync", options: groupOptions(type ? Number(type) : null), disabled: !type,
  placeholder: type ? "Not placed yet" : "Choose the type first", className: "md:col-span-2", description: "Where its balance appears. You can choose or change it later." });

export function NewAccountDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createAccount);
  const [create, creating] = useCreateLedgerAccountMutation();
  const [message, setMessage] = useState("");
  const form = useForm<AccountFormValues>({ resolver: zodResolver(accountFormSchema), defaultValues: { number: "", name: "", type: null, group: null } });
  const type = useWatch({ control: form.control, name: "type" })?.value;
  // A place belongs to a type, so another type starts without one; equity has only one place.
  useEffect(() => { const places = groupOptions(type ? Number(type) : null); form.setValue("group", (places.length === 1 ? places[0] : null) ?? null, { shouldValidate: form.formState.isSubmitted }); }, [type, form]);
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const chosenType = ([0, 1, 2, 3, 4] as const).find((item) => String(item) === values.type?.value); if (chosenType === undefined) return;
    const group = groupNumber(values.group?.value);
    setMessage("");
    const result = await create({ ...ledgerAudit.accounts, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceAccountRequest: { number: values.number, name: values.name, type: chosenType, ...(group === undefined ? {} : { group }) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Account created"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New account" description={`An account in the books of ${company.legalName}.`} form={form} fields={[...newFields, placeField(type)]} submitLabel="Create account"
    busy={creating.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** The name and the place in the statements. A closed account keeps its name, but its history can still move to another place. An account without a place may stay so; one that has a place can only move to another. */
export function EditAccountDialog({ company, account, onClose }: { company: LedgerCompany; account: LedgerAccount; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editAccount);
  const [edit, editing] = useEditLedgerAccountMutation();
  const [message, setMessage] = useState("");
  const placed = account.group !== null;
  const places = groupOptions(account.type);
  const form = useForm<AccountEditValues>({ resolver: zodResolver(accountEditSchema(placed)), defaultValues: { name: account.name, group: places.find((item) => item.value === String(account.group)) ?? null, needsCostCentre: account.needsCostCentre } });
  const fields: readonly WizardField<AccountEditValues>[] = [{ type: InputTypes.TEXT, name: "name", label: "Name", required: true, readOnly: account.isClosed, ...(account.isClosed ? { description: "The name of a closed account does not change." } : {}) },
    { type: InputTypes.SELECT, name: "group", label: "Place in the statements", mode: "single", source: "sync", options: places, required: placed, placeholder: "Not placed yet" },
    ...(account.control === null && !account.isClosed ? [{ type: InputTypes.SWITCH, name: "needsCostCentre", label: "Needs a cost centre", description: "An entry made by hand must then name one on this account." } satisfies WizardField<AccountEditValues>] : [])];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const group = groupNumber(values.group?.value);
    setMessage("");
    const result = await edit({ ...ledgerAudit.accounts, companyId: company.id, id: account.id, domainEntitiesFinanceLedgerEditFinanceAccountRequest: { name: account.isClosed ? account.name : values.name, version: account.version, ...(values.needsCostCentre === account.needsCostCentre ? {} : { needsCostCentre: values.needsCostCentre }), ...(group === undefined ? {} : { group }) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Account saved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Edit account ${account.number}`} description={account.isClosed ? "The account is closed, but its history can still move. Statements of any date use the new place." : "Entries already posted show the new name too, and statements of any date use the new place."} form={form} fields={fields} columns="" submitLabel="Save account"
    busy={editing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

type RoleValues = z.infer<typeof accountRoleSchema>;
const roleFields: readonly WizardField<RoleValues>[] = [{ type: InputTypes.SELECT, name: "role", label: "Used for", mode: "single", source: "sync", searchable: true, options: accountRoles, placeholder: "Nothing in particular" }];
export function RoleDialog({ company, account, onClose }: { company: LedgerCompany; account: LedgerAccount; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editRoles);
  const [save, saving] = useSetLedgerAccountRoleMutation();
  const [message, setMessage] = useState("");
  const form = useForm<RoleValues>({ resolver: zodResolver(accountRoleSchema), defaultValues: { role: accountRoles.find((item) => item.value === String(account.role)) ?? null } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const role = roleNumber(values.role?.value);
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
