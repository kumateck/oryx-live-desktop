import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useApproveLedgerSettingMutation, useChangeCloseTaskMutation, useChangeLedgerSettingMutation, useRejectLedgerSettingMutation } from "../api/ledger-api";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { choiceFormSchema, closeTaskFormSchema, numberFormSchema, settingKind, settingOptions, settingWords, type ChoiceFormValues, type CloseTaskFormValues, type LedgerSetting, type NumberFormValues, type OwnCloseTask, type SettingChange, type SettingPerson } from "../lib/settings";

interface StepProps { company: LedgerCompany; onClose: () => void }
const sent = "Change sent for approval"; const approvalNote = <p className="rounded-md bg-muted p-2 text-sm">Another person approves it. Until then nothing changes.</p>;
const describe = (setting: LedgerSetting) => `${setting.explanation ? `${setting.explanation} ` : ""}Now: ${settingWords(setting, setting.value)}.`;

function useSettingChange({ company, setting, onClose }: StepProps & { setting: LedgerSetting }) {
  const permission = usePermissionAction(ledgerKeys.changeSettings); const [change, changing] = useChangeLedgerSettingMutation(); const [message, setMessage] = useState("");
  const send = async (value: string, reason: string) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (value === setting.value) { setMessage("This is already the value in use."); return; }
    setMessage("");
    const result = await change({ ...ledgerAudit.settings, companyId: company.id, domainEntitiesFinanceLedgerChangeFinanceSettingRequest: { key: setting.key, value, reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(sent); onClose();
  };
  return { allowed: permission.allowed, busy: changing.isLoading, message, send };
}

function ChoiceDialog(props: StepProps & { setting: LedgerSetting }) {
  const { setting, onClose } = props; const work = useSettingChange(props); const options = settingOptions(setting);
  const form = useForm<ChoiceFormValues>({ resolver: zodResolver(choiceFormSchema), defaultValues: { value: options.find((item) => item.value === setting.value) ?? null, reason: "" } });
  const fields: WizardField<ChoiceFormValues>[] = [
    { type: InputTypes.SELECT, name: "value", label: "New value", mode: "single", source: "sync", options, required: true },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Why", required: true },
  ];
  return <FormDialog allowed={work.allowed} title={setting.name} description={describe(setting)} form={form} fields={fields} columns="" submitLabel="Send for approval" busy={work.busy} message={work.message} footnote={approvalNote} onClose={onClose}
    onSubmit={(event) => void form.handleSubmit((values) => values.value ? work.send(values.value.value, values.reason) : undefined)(event)} />;
}

function NumberDialog(props: StepProps & { setting: LedgerSetting }) {
  const { setting, onClose } = props; const work = useSettingChange(props);
  const form = useForm<NumberFormValues>({ resolver: zodResolver(numberFormSchema(setting)), defaultValues: { value: Number(setting.value), reason: "" } });
  const fields: WizardField<NumberFormValues>[] = [
    { type: InputTypes.NUMBER, name: "value", label: setting.unit ? `New value, ${setting.unit}` : "New value", required: true },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Why", required: true },
  ];
  return <FormDialog allowed={work.allowed} title={setting.name} description={describe(setting)} form={form} fields={fields} columns="" submitLabel="Send for approval" busy={work.busy} message={work.message} footnote={approvalNote} onClose={onClose}
    onSubmit={(event) => void form.handleSubmit((values) => work.send(String(values.value), values.reason))(event)} />;
}

export const ChangeSettingDialog = (props: StepProps & { setting: LedgerSetting }) => props.setting.kind === settingKind.number ? <NumberDialog {...props} /> : <ChoiceDialog {...props} />;

/** Adds a task of the company to the month close, or changes one. */
export function CloseTaskDialog({ company, people, task, onClose }: StepProps & { people: readonly SettingPerson[]; task: OwnCloseTask | null }) {
  const permission = usePermissionAction(ledgerKeys.changeSettings); const [change, changing] = useChangeCloseTaskMutation(); const [message, setMessage] = useState("");
  const options = people.map((item) => ({ value: item.id, label: item.name }));
  const form = useForm<CloseTaskFormValues>({ resolver: zodResolver(closeTaskFormSchema), defaultValues: { name: task?.name ?? "", detail: task?.detail ?? "", reason: "",
    signer: task?.signerId ? { value: task.signerId, label: task.signer ?? "This person" } : null } });
  const fields: WizardField<CloseTaskFormValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Task", required: true, placeholder: "For example, count the petty cash" },
    { type: InputTypes.TEXTAREA, name: "detail", label: "What to do", required: true },
    { type: InputTypes.SELECT, name: "signer", label: "Who signs it", mode: "single", source: "sync", options, placeholder: "Everyone who may sign", description: "Leave it empty for everyone who may sign close tasks." },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Why", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await change({ ...ledgerAudit.settings, companyId: company.id, domainEntitiesFinanceLedgerChangeFinanceCloseTaskRequest: { id: task?.id ?? null, name: values.name, detail: values.detail, signerId: values.signer?.value ?? null, inUse: true, reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(sent); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={task ? "Change close task" : "New close task"} description="It must be signed every month before the month can close." form={form} fields={fields} columns="" submitLabel="Send for approval"
    busy={changing.isLoading} message={message} footnote={approvalNote} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function StopCloseTaskDialog({ company, task, onClose }: StepProps & { task: OwnCloseTask }) {
  const [change] = useChangeCloseTaskMutation();
  return <ReasonDialog title={`Stop "${task.name}"?`} description="Months that are still open no longer ask for it. Closed months keep their record. Another person approves this." label="Why" confirmLabel="Send for approval" busyLabel="Sending…" maxLength={500}
    require={ledgerKeys.changeSettings} onClose={onClose} onConfirm={async (reason) => {
      const result = await change({ ...ledgerAudit.settings, companyId: company.id, domainEntitiesFinanceLedgerChangeFinanceCloseTaskRequest: { id: task.id, name: task.name, detail: task.detail, signerId: task.signerId, inUse: false, reason } });
      if ("error" in result) return apiErrorMessage(result.error);
      toast.success(sent); return null;
    }} />;
}

export function DecideSettingDialog({ company, change, approving, mine, onClose }: StepProps & { change: SettingChange; approving: boolean; mine: boolean }) {
  const [approve] = useApproveLedgerSettingMutation(); const [reject] = useRejectLedgerSettingMutation(); const base = { ...ledgerAudit.settings, companyId: company.id, id: change.id };
  if (approving) return <ConfirmActionDialog title="Approve this change?" description={`${change.name}. ${change.oldValue ? `From "${change.oldValue}" to "${change.value}".` : change.value} Reason given: ${change.reason}`} confirmLabel="Approve" busyLabel="Approving…" destructive={false}
    require={ledgerKeys.approveSettings} onClose={onClose} onConfirm={async () => {
      const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Change approved"); return null;
    }} />;
  return <ReasonDialog title={mine ? "Withdraw this change?" : "Reject this change?"} description={`${change.name} stays as it is.`} label="Reason" confirmLabel={mine ? "Withdraw" : "Reject"} busyLabel="Saving…" maxLength={500} require={ledgerKeys.rejectSettings} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success(mine ? "Change withdrawn" : "Change rejected"); return null;
  }} />;
}
