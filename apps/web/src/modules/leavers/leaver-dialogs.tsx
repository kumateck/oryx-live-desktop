import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen, dated, personOptions, sentDay, writtenDay } from "@/shared/hr/hr-records";
import { leaverOptionsSchema, leaverPermissions as keys, leaversApi, leavingReasons, type Leaver, type LeaverDetails, type LeaverItem } from "@/shared/hr/leavers-api";

const reasons = leavingReasons.map((label, value) => ({ value: String(value), label }));
const dates = {
  reason: chosen("Choose why they are leaving"), noticeDate: dated("Choose the day notice was given"), lastDay: dated("Choose the last day"), note: z.string().max(2000, "Keep the note under 2000 characters"),
};
const inOrder = (values: { noticeDate: Date | null; lastDay: Date | null }) => !values.noticeDate || !values.lastDay || values.lastDay >= values.noticeDate;
const order = { path: ["lastDay"], message: "The last day must be on or after the day notice was given" };

const startSchema = z.object({ employee: chosen("Choose the person"), ...dates }).refine(inOrder, order);
type StartValues = z.infer<typeof startSchema>;
export function StartLeaverDialog({ onClose }: { onClose: () => void }) {
  const [start, starting] = leaversApi.useStartLeaverMutation();
  const permission = usePermissionAction(keys.add);
  const query = leaversApi.useLeaverOptionsQuery();
  const options = useMemo(() => { const parsed = leaverOptionsSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<StartValues>({ resolver: zodResolver(startSchema), defaultValues: { employee: null, reason: null, noticeDate: new Date(), lastDay: null, note: "" } });
  const fields: WizardField<StartValues>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "employee", label: "Employee", required: true, className: "md:col-span-2", placeholder: query.isLoading ? "Loading people…" : "Select employee", options: personOptions(options?.people ?? []) },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "reason", label: "Reason", required: true, placeholder: "Select reason", options: reasons },
    { type: InputTypes.DATE, name: "noticeDate", label: "Notice given on", required: true, maxDate: new Date() },
    { type: InputTypes.DATE, name: "lastDay", label: "Last day", required: true, ...(options?.noticeDays ? { description: `Usual notice is ${options.noticeDays} days. Follow their contract.` } : {}) },
    { type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, className: "md:col-span-2", description: "Only people who manage leavers see the reason and this note." },
  ];
  const submit = useSave<StartValues>(async (values) => values.employee && values.reason && values.noticeDate && values.lastDay
    ? start({ employeeId: values.employee.value, reason: Number(values.reason.value), noticeDate: sentDay(values.noticeDate), lastDay: sentDay(values.lastDay), note: values.note.trim() || null }) : {}, "Leaver recorded", onClose, permission.check);
  const unread = query.error ? apiErrorMessage(query.error) : query.data && !options ? "The server returned people the app could not read." : "";
  return <SettingsFormDialog title="Someone is leaving" description="Each department is asked to sign off its part of the checklist." form={form} fields={fields} saving={starting.isLoading} submitDisabled={!options}
    message={submit.message || unread} submitLabel="Record leaver" onClose={onClose} onSubmit={submit.submit} />;
}

const days = "Enter 0 to 366 days, with at most two decimals";
export const editLeaverSchema = z.object({
  ...dates, leaveDaysToPay: z.number().min(0, days).max(366, days).refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, days).or(z.nan()), finalPayNote: z.string().max(2000, "Keep the final pay note under 2000 characters"),
}).refine(inOrder, order);
type EditValues = z.infer<typeof editLeaverSchema>;
export function EditLeaverDialog({ leaver, details, onClose }: { leaver: Leaver; details: LeaverDetails; onClose: () => void }) {
  const [update, updating] = leaversApi.useUpdateLeaverMutation();
  const permission = usePermissionAction(keys.edit);
  const form = useForm<EditValues>({ resolver: zodResolver(editLeaverSchema), defaultValues: {
    reason: reasons[details.reason] ?? null, noticeDate: writtenDay(details.noticeDate), lastDay: writtenDay(leaver.lastDay), note: details.note ?? "", leaveDaysToPay: details.leaveDaysToPay ?? Number.NaN, finalPayNote: details.finalPayNote ?? "" } });
  const fields: WizardField<EditValues>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "reason", label: "Reason", required: true, options: reasons },
    { type: InputTypes.DATE, name: "noticeDate", label: "Notice given on", required: true, maxDate: new Date() },
    { type: InputTypes.DATE, name: "lastDay", label: "Last day", required: true },
    { type: InputTypes.NUMBER, name: "leaveDaysToPay", label: "Unused leave days to pay", min: 0, max: 366, step: 0.5, description: `${details.leaveLeft} left on their balance. Needed before you complete; enter 0 for none.` },
    { type: InputTypes.TEXTAREA, name: "finalPayNote", label: "Final pay", rows: 3, className: "md:col-span-2", description: "What payroll must add or take off in the last run." },
    { type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, className: "md:col-span-2" },
  ];
  const submit = useSave<EditValues>(async (values) => values.reason && values.noticeDate && values.lastDay ? update({ id: leaver.id, body: {
    reason: Number(values.reason.value), noticeDate: sentDay(values.noticeDate), lastDay: sentDay(values.lastDay), note: values.note.trim() || null,
    leaveDaysToPay: Number.isNaN(values.leaveDaysToPay) ? null : values.leaveDaysToPay, finalPayNote: values.finalPayNote.trim() || null } }) : {}, "Leaver updated", onClose, permission.check);
  return <SettingsFormDialog title={`Edit the leaving of ${leaver.employeeName}`} description="Dates, unused leave and final pay." form={form} fields={fields} saving={updating.isLoading} message={submit.message} submitLabel="Save changes" onClose={onClose} onSubmit={submit.submit} />;
}

const clearSchema = z.object({ note: z.string().max(1000, "Keep the note under 1000 characters") });
type ClearValues = z.infer<typeof clearSchema>;
export function ClearItemDialog({ leaver, item, onClose }: { leaver: Leaver; item: LeaverItem; onClose: () => void }) {
  const [clear, clearing] = leaversApi.useClearLeaverItemMutation();
  const permission = usePermissionAction(keys.clear);
  const undo = item.clearedAt !== null;
  const form = useForm<ClearValues>({ resolver: zodResolver(clearSchema), defaultValues: { note: item.note ?? "" } });
  const fields: WizardField<ClearValues>[] = [{ type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, className: "md:col-span-2", description: undo ? "Say what is still missing." : "For example, what was returned, or that it does not apply." }];
  const submit = useSave<ClearValues>((values) => clear({ id: leaver.id, itemId: item.id, cleared: !undo, note: values.note.trim() || null }), undo ? "Sign-off taken back" : "Signed off", onClose, permission.check);
  return <SettingsFormDialog title={undo ? `Take back the sign-off of "${item.name}"?` : `Sign off "${item.name}"?`} description={`For ${leaver.employeeName}. ${undo ? "It counts as open again." : "Your name and the time are recorded."}`}
    form={form} fields={fields} saving={clearing.isLoading} message={submit.message} submitLabel={undo ? "Take back" : "Sign off"} onClose={onClose} onSubmit={submit.submit} />;
}
