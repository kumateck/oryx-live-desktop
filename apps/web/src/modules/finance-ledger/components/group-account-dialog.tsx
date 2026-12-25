import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateGroupAccountMutation, useEditGroupAccountMutation } from "../api/group-api";
import { groupAccountFormSchema, groupTypes, type FinanceGroup, type GroupAccount, type GroupAccountFormValues } from "../lib/groups";
import { groupLabel, groupNumber, groupOptions, ledgerAudit, ledgerKeys, typeLabel } from "../lib/ledger";

const typeNumbers = [0, 1, 2, 3, 4] as const;

/** A new group account, or the name and place of one. Its number and type stay, because companies are matched to them. */
export function GroupAccountDialog({ group, account, onClose }: { group: FinanceGroup; account: GroupAccount | null; onClose: () => void }) {
  const permission = usePermissionAction(account ? ledgerKeys.editGroupAccount : ledgerKeys.createGroupAccount); const [create, creating] = useCreateGroupAccountMutation(); const [edit, editing] = useEditGroupAccountMutation(); const [message, setMessage] = useState("");
  const form = useForm<GroupAccountFormValues>({ resolver: zodResolver(groupAccountFormSchema), defaultValues: { number: account?.number ?? "", name: account?.name ?? "", type: account ? { value: String(account.type), label: typeLabel(account.type) } : null, place: account ? { value: String(account.place), label: groupLabel(account.place) } : null } });
  const type = form.watch("type"); const fixed = account !== null;
  const fields: WizardField<GroupAccountFormValues>[] = [
    { type: InputTypes.TEXT, name: "number", label: "Number", required: true, disabled: fixed }, { type: InputTypes.TEXT, name: "name", label: "Name", required: true },
    { type: InputTypes.SELECT, name: "type", label: "Type", mode: "single", source: "sync", options: [...groupTypes], required: true, disabled: fixed }, { type: InputTypes.SELECT, name: "place", label: "Place in the statements", mode: "single", source: "sync", options: groupOptions(type ? Number(type.value) : null), required: true }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const place = groupNumber(values.place?.value); const kind = typeNumbers.find((item) => String(item) === values.type?.value); if (place === undefined || kind === undefined) return;
    setMessage(""); const base = { ...ledgerAudit.groupAccounts, groupId: group.id };
    const result = account ? await edit({ ...base, id: account.id, domainEntitiesFinanceLedgerEditFinanceGroupAccountRequest: { name: values.name, place, version: account.version } })
      : await create({ ...base, domainEntitiesFinanceLedgerCreateFinanceGroupAccountRequest: { number: values.number, name: values.name, type: kind, place } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(account ? "Group account saved" : "Group account added"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={account ? `${account.number} ${account.name}` : "New group account"} description={account ? "Published versions keep the name and place they were published with." : "Match the accounts of the companies to it afterwards."} form={form} fields={fields} submitLabel={account ? "Save" : "Add account"}
    busy={creating.isLoading || editing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
