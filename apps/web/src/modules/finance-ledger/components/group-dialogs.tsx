import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { useAddGroupCompanyMutation, useCreateFinanceGroupMutation, useEditFinanceGroupMutation } from "../api/group-api";
import { useCompanyOptions } from "../hooks/use-company-options";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { addCompanySchema, groupFormSchema, groupNameSchema, groupPath, type FinanceGroup, type GroupFormValues } from "../lib/groups";
import { dateText, ledgerAudit, ledgerKeys } from "../lib/ledger";
import { ProblemNote } from "./ledger-frame";

/** Starts a group with its parent. The group accounts are copied from the parent, so nothing is typed twice. */
export function GroupDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate(); const permission = usePermissionAction(ledgerKeys.createGroup); const companies = useCompanyOptions(); const currencies = useLedgerCurrencies();
  const [create, creating] = useCreateFinanceGroupMutation(); const [message, setMessage] = useState("");
  const form = useForm<GroupFormValues>({ resolver: zodResolver(groupFormSchema), defaultValues: { name: "", parent: null, currency: null, date: null } });
  const fields: WizardField<GroupFormValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Name of the group", required: true }, { type: InputTypes.SELECT, name: "parent", label: "Parent company", mode: "single", source: "sync", options: companies.options, required: true, placeholder: "The company that owns the others" },
    { type: InputTypes.SELECT, name: "currency", label: "Combined currency", mode: "single", source: "sync", options: currencies.options, required: true },
    { type: InputTypes.DATE, name: "date", label: "First day of the group", required: true, description: "Usually the first day of the parent's books." }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.parent || !values.currency || !values.date) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.groups, domainEntitiesFinanceLedgerCreateFinanceGroupRequest: { name: values.name, parentCompanyId: values.parent.value, currencyId: values.currency.value, date: dateText(values.date) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Group created"); onClose();
    if (typeof result.data === "string") void navigate(groupPath("groups", result.data));
  });
  return <FormDialog allowed={permission.allowed} title="New group" description="You see its combined figures at once. Add others with People with access. Belonging to a group opens no company." form={form} fields={fields} submitLabel="Create group" busy={creating.isLoading} message={message}
    onSubmit={(event) => void submit(event)} onClose={onClose} footnote={companies.problem ?? currencies.error ? <ProblemNote message={companies.problem ?? currencies.error ?? ""} /> : null} />;
}

export function GroupNameDialog({ group, onClose }: { group: FinanceGroup; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editGroup); const [edit, editing] = useEditFinanceGroupMutation(); const [message, setMessage] = useState("");
  const form = useForm<{ name: string }>({ resolver: zodResolver(groupNameSchema), defaultValues: { name: group.name } });
  const submit = form.handleSubmit(async ({ name }) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await edit({ ...ledgerAudit.groups, groupId: group.id, domainEntitiesFinanceLedgerEditFinanceGroupRequest: { name, version: group.version } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Name saved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Name of the group" description="Published versions keep the name they were published with." form={form} fields={[{ type: InputTypes.TEXT, name: "name", label: "Name", required: true }]} columns="" submitLabel="Save" busy={editing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** Brings a company into the group. It changes no figure until a share is approved. */
export function AddCompanyDialog({ group, onClose }: { group: FinanceGroup; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.addGroupCompany); const companies = useCompanyOptions(); const [add, adding] = useAddGroupCompanyMutation(); const [message, setMessage] = useState("");
  const form = useForm<{ company: SelectOption | null }>({ resolver: zodResolver(addCompanySchema), defaultValues: { company: null } });
  const options = companies.options.filter((item) => !group.companies.some((member) => member.companyId === item.value));
  const submit = form.handleSubmit(async ({ company }) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!company) return;
    setMessage("");
    const result = await add({ ...ledgerAudit.groups, groupId: group.id, domainEntitiesFinanceLedgerAddFinanceGroupCompanyRequest: { companyId: company.value } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Company added. Enter the share next"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Add a company" description="Accounts with the same number and type are matched at once. No figure changes until its share is entered and approved." form={form} columns=""
    fields={[{ type: InputTypes.SELECT, name: "company", label: "Company", mode: "single", source: "sync", options, required: true, placeholder: "A company you may open" }]} submitLabel="Add company" busy={adding.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={companies.problem ? <ProblemNote message={companies.problem} /> : companies.loaded && !options.length ? <p className="text-sm text-muted-foreground">Every company you may open is already in this group.</p> : null} />;
}
