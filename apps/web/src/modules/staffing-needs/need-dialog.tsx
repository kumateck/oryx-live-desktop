import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { departmentApi, departmentAudit } from "@/modules/departments/departments";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { shiftApi, shiftAudit, shiftCategoryRowsSchema, shiftTypeRowsSchema } from "@/modules/shift-types/shifts";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { skillOptionsSchema, staffingPermissions, trainingApi, type StaffingNeed } from "@/shared/training/training-api";

const option = z.object({ value: z.string().min(1), label: z.string() });
const chosen = (message: string) => option.nullable().refine((value): boolean => Boolean(value), message);
const people = (message: string) => z.number({ error: message }).int("Enter whole people").max(500, "Enter 500 or fewer");
/** `counts` holds the people needed for each chosen skill, by skill id. One left blank means one person. */
export const needFormSchema = z.object({
  department: chosen("Choose the department"), line: chosen("Choose the line or room"), shift: option.nullable(),
  minimumPeople: people("Enter the smallest team").min(1, "Enter 1 or more"), minimumSupervisors: people("Enter the supervisors needed, or 0").min(0, "Enter 0 or more"),
  skills: z.array(option), counts: z.record(z.string(), z.number().or(z.nan()).optional()),
}).superRefine((values, context) => {
  if (values.minimumSupervisors > values.minimumPeople) context.addIssue({ code: "custom", path: ["minimumSupervisors"], message: "Supervisors are part of the team, so there cannot be more of them than people" });
  for (const skill of values.skills) {
    const count = needed(values.counts[skill.value]);
    if (!Number.isInteger(count) || count < 1 || count > values.minimumPeople) context.addIssue({ code: "custom", path: ["counts", skill.value], message: "Enter at least 1 and no more than the team" });
  }
});
type Values = z.infer<typeof needFormSchema>;
export const needed = (count: number | undefined): number => count === undefined || Number.isNaN(count) ? 1 : count;

export function StaffingNeedDialog({ item, onClose }: { item: StaffingNeed | null; onClose: () => void }) {
  const [save, saving] = trainingApi.useSaveStaffingNeedMutation();
  const permission = usePermissionAction(item ? staffingPermissions.edit : staffingPermissions.add);
  const departments = departmentApi.useGetApiV1DepartmentQuery({ ...departmentAudit, page: 1, pageSize: 500 });
  const lineQuery = shiftApi.useGetApiV1ShiftCategoryQuery(shiftAudit.categories), shiftQuery = shiftApi.useGetApiV1ShiftTypeQuery(shiftAudit.types), skillQuery = trainingApi.useSkillOptionsQuery();
  const form = useForm<Values>({ resolver: zodResolver(needFormSchema), defaultValues: {
    department: item ? { value: item.departmentId, label: item.departmentName } : null, line: item ? { value: item.shiftCategoryId, label: item.lineName } : null,
    shift: item?.shiftTypeId ? { value: item.shiftTypeId, label: item.shiftName ?? "Unnamed shift" } : null, minimumPeople: item?.minimumPeople ?? 1, minimumSupervisors: item?.minimumSupervisors ?? 0,
    skills: (item?.skills ?? []).map((row) => ({ value: row.skillId, label: row.skillName })), counts: Object.fromEntries((item?.skills ?? []).map((row) => [row.skillId, row.minimumPeople])) } });
  const skills = useWatch({ control: form.control, name: "skills" });
  const options = useMemo(() => {
    const lines = shiftCategoryRowsSchema.safeParse(lineQuery.data), shifts = shiftTypeRowsSchema.safeParse(shiftQuery.data), known = skillOptionsSchema.safeParse(skillQuery.data ?? []);
    const choices = (rows: readonly { id: string; name: string }[]) => rows.map((row) => ({ value: row.id, label: row.name }));
    return { lines: choices(lines.success ? lines.data : []), shifts: choices(shifts.success ? shifts.data : []), skills: choices(known.success ? known.data : []) };
  }, [lineQuery.data, shiftQuery.data, skillQuery.data]);
  const fields: WizardField<Values>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "department", label: "Department", required: true, placeholder: departments.isLoading ? "Loading departments…" : "Select department",
      options: (departments.data?.data ?? []).flatMap((row) => row.id && row.name ? [{ value: row.id, label: row.name }] : []) },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "line", label: "Line or room", required: true, placeholder: lineQuery.isLoading ? "Loading lines…" : "Select line", options: options.lines, description: "These are the shift categories." },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "shift", label: "Shift", placeholder: "Every shift", options: options.shifts, className: "md:col-span-2", description: "A need for one shift is used in place of the line's need for every shift." },
    { type: InputTypes.NUMBER, name: "minimumPeople", label: "Smallest team", required: true, min: 1, max: 500 },
    { type: InputTypes.NUMBER, name: "minimumSupervisors", label: "Supervisors in the team", required: true, min: 0, max: 500, description: "People trained in a skill marked as supervisory." },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "skills", label: "Skills the team needs", className: "md:col-span-2", placeholder: skillQuery.isLoading ? "Loading skills…" : "Select skills", options: options.skills },
    ...skills.map((skill): WizardField<Values> => ({ type: InputTypes.NUMBER, name: `counts.${skill.value}`, label: `People trained in ${skill.label}`, min: 1, max: 500, placeholder: "1" })),
  ];
  const submit = useSave<Values>(async (values) => {
    if (!values.department || !values.line) return {};
    return save({ id: item?.id ?? null, body: { departmentId: values.department.value, shiftCategoryId: values.line.value, shiftTypeId: values.shift?.value ?? null, minimumPeople: values.minimumPeople, minimumSupervisors: values.minimumSupervisors,
      skills: values.skills.map((skill) => ({ skillId: skill.value, minimumPeople: needed(values.counts[skill.value]) })) } });
  }, item ? "Staffing need updated" : "Staffing need added", onClose, permission.check);
  const failure = lineQuery.error ?? shiftQuery.error ?? skillQuery.error;
  return <SettingsFormDialog title={item ? `Edit ${item.lineName}` : "Add a staffing need"} description="The fewest people this line needs on a shift, and what they must be trained in." form={form} fields={fields} saving={saving.isLoading}
    message={submit.message || (failure ? apiErrorMessage(failure) : "")} submitLabel={item ? "Save need" : "Add need"} onClose={onClose} onSubmit={submit.submit} />;
}
