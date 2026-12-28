import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen, dated, personOptions, sentDay, sentDayOrNull, writtenDay } from "@/shared/hr/hr-records";
import { MedicalResult, medicalChecksApi, medicalOptionsSchema, medicalPermissions as keys, medicalResultLabels, type CheckBody, type MedicalCheck } from "@/shared/hr/medical-checks-api";

const limited = String(MedicalResult.FitWithLimits);
const results = medicalResultLabels.map((label, value) => ({ value: String(value), label }));
const shape = {
  checkedOn: dated("Choose the day of the check"), result: chosen("Choose the result"), limits: z.string().trim().max(500, "Keep the limits under 501 characters"), provider: z.string().trim().max(200, "Keep this under 201 characters"),
  note: z.string().trim().max(1000, "Keep the note under 1001 characters"), nextDueOn: z.date().nullable(),
};
interface ResultValues { checkedOn: Date | null; result: { value: string; label: string } | null; limits: string; provider: string; note: string; nextDueOn: Date | null }
function complete(values: ResultValues, context: z.RefinementCtx) {
  if (values.result?.value === limited && !values.limits) context.addIssue({ code: "custom", path: ["limits"], message: "Say what the person must not do" });
  if (values.checkedOn && values.nextDueOn && values.nextDueOn <= values.checkedOn) context.addIssue({ code: "custom", path: ["nextDueOn"], message: "Choose a day after the check" });
}
const resultFields = (withLimits: boolean, next: string): WizardField<ResultValues>[] => [
  { type: InputTypes.DATE, name: "checkedOn", label: "Checked on", required: true, maxDate: new Date() },
  { type: InputTypes.SELECT, mode: "single", source: "sync", name: "result", label: "Result", required: true, placeholder: "Select result", options: results },
  ...(withLimits ? [{ type: InputTypes.TEXTAREA, name: "limits" as const, label: "What they must not do", required: true, rows: 2, className: "md:col-span-2", description: "For example no heavy lifting. Leave out the medical reason." }] : []),
  { type: InputTypes.TEXT, name: "provider", label: "Clinic or doctor" }, { type: InputTypes.DATE, name: "nextDueOn", label: "Next check", description: next },
  { type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, className: "md:col-span-2", description: "Do not write what the doctor found. Keep the medical report outside this system." },
];
const body = (values: ResultValues): CheckBody | null => values.checkedOn && values.result ? {
  checkedOn: sentDay(values.checkedOn), result: Number(values.result.value), limits: values.result.value === limited ? values.limits : null, provider: values.provider || null, note: values.note || null, nextDueOn: sentDayOrNull(values.nextDueOn) } : null;

const recordSchema = z.object({ employee: chosen("Choose the person"), check: chosen("Choose the check"), ...shape }).superRefine(complete);
type RecordValues = z.infer<typeof recordSchema>;
/** `from` is somebody on the list of people who need a check. */
export function RecordCheckDialog({ from, onClose }: { from: { employeeId: string; employeeName: string; medicalCheckTypeId: string; checkName: string } | null; onClose: () => void }) {
  const [record, recording] = medicalChecksApi.useRecordMedicalCheckMutation();
  const permission = usePermissionAction(keys.add);
  const query = medicalChecksApi.useMedicalCheckOptionsQuery();
  const options = useMemo(() => { const parsed = medicalOptionsSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<RecordValues>({ resolver: zodResolver(recordSchema), defaultValues: { employee: from ? { value: from.employeeId, label: from.employeeName } : null, check: from ? { value: from.medicalCheckTypeId, label: from.checkName } : null,
    checkedOn: new Date(), result: null, limits: "", provider: "", note: "", nextDueOn: null } });
  const [result, check] = useWatch({ control: form.control, name: ["result", "check"] });
  const kind = options?.types.find((row) => row.id === check?.value);
  const next = !kind ? "Leave blank to use the usual time." : kind.repeatMonths === null ? "This check is done once. Enter a day only if the doctor asked for one." : `Leave blank for ${kind.repeatMonths} months after the check.`;
  const waiting = query.isLoading ? "Loading…" : null;
  const fields: WizardField<RecordValues>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "employee", label: "Employee", required: true, placeholder: waiting ?? "Select employee", options: personOptions(options?.people ?? []) },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "check", label: "Check", required: true, placeholder: waiting ?? "Select check", options: (options?.types ?? []).map((row) => ({ value: row.id, label: row.name })) },
    ...resultFields(result?.value === limited, next) as WizardField<RecordValues>[],
  ];
  const submit = useSave<RecordValues>(async (values) => { const sent = body(values); return sent && values.employee && values.check ? record({ employeeId: values.employee.value, medicalCheckTypeId: values.check.value, ...sent }) : {}; }, "Check recorded", onClose, permission.check);
  const unread = query.error ? apiErrorMessage(query.error) : query.data && !options ? "The server returned people the app could not read." : "";
  return <SettingsFormDialog title="Record a medical check" description="Only the result for work is kept here." form={form} fields={fields} saving={recording.isLoading} submitDisabled={!options} message={submit.message || unread}
    submitLabel="Record check" onClose={onClose} onSubmit={submit.submit} />;
}

const editSchema = z.object(shape).superRefine(complete);
export function EditCheckDialog({ check, onClose }: { check: MedicalCheck; onClose: () => void }) {
  const [update, updating] = medicalChecksApi.useUpdateMedicalCheckMutation();
  const permission = usePermissionAction(keys.edit);
  const form = useForm<ResultValues>({ resolver: zodResolver(editSchema), defaultValues: { checkedOn: writtenDay(check.checkedOn), result: results[check.result] ?? null, limits: check.limits ?? "", provider: check.provider ?? "", note: check.note ?? "", nextDueOn: writtenDay(check.nextDueOn) } });
  const result = useWatch({ control: form.control, name: "result" });
  const submit = useSave<ResultValues>(async (values) => { const sent = body(values); return sent ? update({ id: check.id, body: sent }) : {}; }, "Check updated", onClose, permission.check);
  return <SettingsFormDialog title={`${check.checkName} for ${check.employeeName}`} description="Correct what was recorded. For a new check, record another one." form={form} fields={resultFields(result?.value === limited, "Clear this to work it out again from the day of the check.")}
    saving={updating.isLoading} message={submit.message} submitLabel="Save check" onClose={onClose} onSubmit={submit.submit} />;
}
