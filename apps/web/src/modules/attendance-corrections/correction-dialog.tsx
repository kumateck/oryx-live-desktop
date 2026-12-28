import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { ClockState, attendanceCorrectionsApi, clockStates, correctionPermissions } from "@/shared/attendance/corrections-api";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen, dated, peopleSchema, personOptions } from "@/shared/hr/hr-records";
import { siteTime } from "./site-time";

/** What the missing clock-in or clock-out list already knows. */
export interface CorrectionStart { employeeId: string; name: string; date: Date; state: ClockState }

const schema = z.object({
  employee: chosen("Choose the person"), date: dated("Choose the day"), time: z.string().nullable().refine((value): boolean => Boolean(value), "Enter the time"),
  state: z.string().nullable().refine((value): boolean => Boolean(value), "Choose clock-in or clock-out"), reason: z.string().trim().min(1, "Say why it is entered by hand").max(500, "Keep the reason under 500 characters"),
}).superRefine((values, context) => {
  // The site works on UTC, as Ghana does, so the two compare directly.
  const time = siteTime(values.date, values.time);
  if (time && Date.parse(time) > Date.now()) context.addIssue({ code: "custom", path: ["time"], message: "The time cannot be in the future" });
});
type Values = z.infer<typeof schema>;

/** Enters a clock-in or clock-out the attendance system missed. The uploaded records stay as they are. */
export function CorrectionDialog({ start, onClose }: { start: CorrectionStart | null; onClose: () => void }) {
  const [create, creating] = attendanceCorrectionsApi.useCreateAttendanceCorrectionMutation();
  const permission = usePermissionAction(correctionPermissions.create);
  const query = attendanceCorrectionsApi.useAttendanceCorrectionPeopleQuery(undefined, { skip: start !== null });
  const people = useMemo(() => { const parsed = peopleSchema.safeParse(query.data); return query.data && parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { employee: start ? { value: start.employeeId, label: start.name } : null, date: start?.date ?? null, time: null, state: start ? String(start.state) : null, reason: "" } });
  const fields: WizardField<Values>[] = [
    ...(start ? [] : [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "employee", label: "Employee", required: true, className: "md:col-span-2", placeholder: query.isLoading ? "Loading people…" : "Select employee", options: personOptions(people ?? []) }] satisfies WizardField<Values>[]),
    { type: InputTypes.RADIO, name: "state", label: "What is missing", required: true, className: "md:col-span-2", options: clockStates.map((label, value) => ({ value: String(value), label })) },
    { type: InputTypes.DATE, name: "date", label: "Day", required: true, maxDate: new Date(), description: "A night shift ends on the next day." }, { type: InputTypes.TIME, name: "time", label: "Time", required: true },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, rows: 3, className: "md:col-span-2" },
  ];
  const submit = useSave<Values>(async (values) => {
    const timeStamp = siteTime(values.date, values.time);
    if (!values.employee || !timeStamp) return {};
    return create({ employeeId: values.employee.value, timeStamp, workState: values.state === String(ClockState.Out) ? ClockState.Out : ClockState.In, reason: values.reason });
  }, "Attendance corrected", onClose, permission.check);
  const unread = start ? "" : query.error ? apiErrorMessage(query.error) : query.data && !people ? "The server returned people the app could not read." : "";
  return <SettingsFormDialog title="Enter a missing time" description={start ? `For ${start.name}. The reason and your name stay on the record.` : "The reason and your name stay on the record. Someone else must correct your own attendance."}
    form={form} fields={fields} saving={creating.isLoading} submitDisabled={!permission.allowed || (!start && !people)} message={submit.message || unread} submitLabel="Save time" onClose={onClose} onSubmit={submit.submit} />;
}
