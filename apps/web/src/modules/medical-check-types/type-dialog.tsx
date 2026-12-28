import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { choiceSchema } from "@/shared/hr/hr-records";
import { medicalChecksApi, medicalTypePermissions as keys, type MedicalCheckType } from "@/shared/hr/medical-checks-api";

const repeat = "Enter 1 to 120 months, or leave it blank", days = "Enter 0 to 365 days";
export const checkTypeSchema = z.object({
  name: z.string().trim().min(1, "Enter the check").max(100, "Keep the name under 101 characters"), description: z.string().trim().max(500, "Keep the description under 501 characters"),
  repeatMonths: z.number().int(repeat).min(1, repeat).max(120, repeat).or(z.nan()), reminderDays: z.number({ error: days }).int(days).min(0, days).max(365, days),
  forEveryone: z.boolean(), departments: z.array(choiceSchema), isActive: z.boolean(),
}).refine((values) => values.forEveryone || values.departments.length > 0, { path: ["departments"], message: "Choose the departments, or make it for everyone" });
type Values = z.infer<typeof checkTypeSchema>;

export function CheckTypeDialog({ item, departments, onClose }: { item: MedicalCheckType | null; departments: { id: string; name: string }[]; onClose: () => void }) {
  const [save, saving] = medicalChecksApi.useSaveMedicalCheckTypeMutation();
  const permission = usePermissionAction(item ? keys.edit : keys.add);
  const form = useForm<Values>({ resolver: zodResolver(checkTypeSchema), defaultValues: {
    name: item?.name ?? "", description: item?.description ?? "", repeatMonths: item ? item.repeatMonths ?? Number.NaN : 12, reminderDays: item?.reminderDays ?? 30, forEveryone: item?.forEveryone ?? true,
    departments: (item?.departments ?? []).map((row) => ({ value: row.id, label: row.name })), isActive: item?.isActive ?? true } });
  const everyone = useWatch({ control: form.control, name: "forEveryone" });
  const fields: WizardField<Values>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Check", required: true, className: "md:col-span-2", placeholder: "Yearly medical examination" },
    { type: InputTypes.NUMBER, name: "repeatMonths", label: "Repeat every (months)", min: 1, max: 120, step: 1, description: "Leave blank if it is done once." },
    { type: InputTypes.NUMBER, name: "reminderDays", label: "Remind this many days before", required: true, min: 0, max: 365, step: 1 },
    { type: InputTypes.SWITCH, name: "forEveryone", label: "Everyone needs it" }, { type: InputTypes.SWITCH, name: "isActive", label: "In use", description: "Off stops reminders and keeps past results." },
    ...(everyone ? [] : [{ type: InputTypes.SELECT, mode: "multiple" as const, source: "sync" as const, name: "departments" as const, label: "Departments that need it", required: true, className: "md:col-span-2", placeholder: "Select departments", options: departments.map((row) => ({ value: row.id, label: row.name })) }]),
    { type: InputTypes.TEXTAREA, name: "description", label: "Description", rows: 2, className: "md:col-span-2" },
  ];
  const submit = useSave<Values>((values) => save({ id: item?.id ?? null, body: { name: values.name, description: values.description || null, repeatMonths: Number.isNaN(values.repeatMonths) ? null : values.repeatMonths, reminderDays: values.reminderDays,
    forEveryone: values.forEveryone, isActive: values.isActive, departmentIds: values.forEveryone ? [] : values.departments.map((row) => row.value) } }), item ? "Check updated" : "Check added", onClose, permission.check);
  return <SettingsFormDialog title={item ? `Edit ${item.name}` : "Add a medical check"} description="A change in how often it repeats applies from the next result." form={form} fields={fields} saving={saving.isLoading}
    message={submit.message} submitLabel={item ? "Save check" : "Add check"} onClose={onClose} onSubmit={submit.submit} />;
}
