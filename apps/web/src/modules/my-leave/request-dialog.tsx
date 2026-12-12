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
import { chosen, dated, sentDay } from "@/shared/hr/hr-records";
import { leaveBalanceApi, ownLeaveTypesSchema, requestOwnLeavePermission } from "@/shared/leave/leave-balance-api";

export const ownLeaveFormSchema = z.object({
  type: chosen("Choose the type of leave"), start: dated("Choose the first day"), end: dated("Choose the last day"), reason: z.string().max(1000, "Keep this under 1000 characters"),
  contact: z.string().trim().min(1, "Enter someone to contact while you are away").max(200, "Keep this under 200 characters"), phone: z.string().trim().min(1, "Enter their phone number").max(40, "Keep this under 40 characters"),
}).refine((values) => !values.start || !values.end || values.end >= values.start, { path: ["end"], message: "This must be on or after the first day" });
type Values = z.infer<typeof ownLeaveFormSchema>;

/** Asks for the signed-in person's own leave. It goes through the same approvals as a request HR enters. */
export function RequestLeaveDialog({ onClose }: { onClose: () => void }) {
  const [request, requesting] = leaveBalanceApi.useRequestOwnLeaveMutation();
  const permission = usePermissionAction(requestOwnLeavePermission);
  const query = leaveBalanceApi.useOwnLeaveTypesQuery();
  const types = useMemo(() => { const parsed = ownLeaveTypesSchema.safeParse(query.data); return query.data && parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<Values>({ resolver: zodResolver(ownLeaveFormSchema), defaultValues: { type: null, start: null, end: null, reason: "", contact: "", phone: "" } });
  const fields: WizardField<Values>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "type", label: "Type of leave", required: true, className: "md:col-span-2", placeholder: query.isLoading ? "Loading leave types…" : types?.length ? "Select type" : "No leave types for your position", options: (types ?? []).map((row) => ({ value: row.id, label: row.name })) },
    { type: InputTypes.DATE, name: "start", label: "First day away", required: true }, { type: InputTypes.DATE, name: "end", label: "Last day away", required: true },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", rows: 2, className: "md:col-span-2" },
    { type: InputTypes.TEXT, name: "contact", label: "Contact while away", required: true }, { type: InputTypes.TEXT, name: "phone", label: "Their phone number", required: true, inputMode: "tel" },
  ];
  const submit = useSave<Values>(async (values) => values.type && values.start && values.end ? request({ leaveTypeId: values.type.value, startDate: sentDay(values.start), endDate: sentDay(values.end),
    justification: values.reason.trim(), contactPerson: values.contact.trim(), contactPersonNumber: values.phone.trim() }) : {}, "Leave requested", onClose, permission.check);
  return <SettingsFormDialog title="Request leave" description="Weekends and holidays are not counted. You can take the request back until it is decided." form={form} fields={fields} saving={requesting.isLoading}
    message={submit.message || (query.error ? apiErrorMessage(query.error) : query.data && !types ? "The server returned leave types the app could not read." : "")} submitLabel="Request leave" onClose={onClose} onSubmit={submit.submit} />;
}
