import { useEffect, useMemo, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useDepartmentOptions } from "@/modules/departments/use-department-options";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { candidatesSchema, crewApi, crewPermissions, type ShiftCrew } from "@/shared/shifts/crew-api";

const option = z.object({ value: z.string().min(1), label: z.string() });
export const crewFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the crew name").max(100, "Keep the name under 100 characters"),
  department: option.nullable().refine((value): boolean => Boolean(value), "Choose the department"),
  people: z.array(option),
});
export type CrewFormValues = z.infer<typeof crewFormSchema>;
const personLabel = (person: { name: string; staffNumber: string | null }) => person.staffNumber ? `${person.name} · ${person.staffNumber}` : person.name;

export function CrewDialog({ item, onClose }: { item: ShiftCrew | null; onClose: () => void }) {
  const [save, saving] = crewApi.useSaveShiftCrewMutation();
  const permission = usePermissionAction(item ? crewPermissions.edit : crewPermissions.add);
  const form = useForm<CrewFormValues>({ resolver: zodResolver(crewFormSchema), defaultValues: {
    name: item?.name ?? "", department: item ? { value: item.departmentId, label: item.departmentName } : null,
    // Someone who has left or moved cannot stay in the crew, so they are taken out here and the change is explained above the form.
    people: (item?.members ?? []).filter((member) => member.canBeRostered).map((member) => ({ value: member.employeeId, label: personLabel(member) })),
  } });
  const department = useWatch({ control: form.control, name: "department" });
  const departments = useDepartmentOptions();
  const previous = useRef(department?.value);
  useEffect(() => {
    if (previous.current !== department?.value) {
      previous.current = department?.value;
      form.setValue("people", []);
    }
  }, [department?.value, form]);
  const candidates = crewApi.useShiftCrewCandidatesQuery(department?.value ?? "", { skip: !department, refetchOnMountOrArgChange: true });
  const people = useMemo(() => {
    if (!candidates.currentData || candidates.isFetching || candidates.error) return null;
    const parsed = candidatesSchema.safeParse(candidates.currentData);
    return parsed.success ? parsed.data.map((person) => {
      const elsewhere = person.shiftCrewId !== null && person.shiftCrewId !== item?.id;
      return { value: person.employeeId, label: elsewhere ? `${personLabel(person)} (in ${person.shiftCrewName ?? "another crew"})` : personLabel(person), disabled: elsewhere };
    }) : null;
  }, [candidates.currentData, candidates.error, candidates.isFetching, item?.id]);
  const fields: WizardField<CrewFormValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Crew name", required: true, placeholder: "Crew A" },
    { type: InputTypes.SELECT, mode: "single", source: "async", name: "department", label: "Department", required: true, disabled: Boolean(item), placeholder: "Select department", loadOptions: departments },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "people", label: "People", disabled: !department || !people, className: "md:col-span-2",
      placeholder: !department ? "Choose the department first" : candidates.isFetching ? "Loading people…" : "Select people", options: people ?? [], description: people?.length === 0 ? "No active employees are assigned directly to this department." : "A person is in one crew at a time." },
  ];
  const submit = useSave<CrewFormValues>(async (values) => {
    if (!values.department) return {};
    // Changing the department leaves people chosen from the one before; only those offered now are sent.
    const offered = new Set((people ?? []).map((person) => person.value));
    return save({ id: item?.id ?? null, body: { name: values.name, departmentId: values.department.value, employeeIds: values.people.map((person) => person.value).filter((id) => offered.has(id)) } });
  }, item ? "Shift crew updated" : "Shift crew added", onClose, permission.check);
  const out = item?.members.filter((member) => !member.canBeRostered) ?? [];
  const unread = candidates.error ? apiErrorMessage(candidates.error) : !candidates.isFetching && candidates.currentData && !people ? "The server returned people the app could not read." : "";
  return <SettingsFormDialog title={item ? `Edit ${item.name}` : "Add a shift crew"}
    description={out.length ? `Saving takes out ${out.map((member) => member.name).join(", ")}, no longer active in this department.` : "People from one department who work the same shifts."}
    form={form} fields={fields} saving={saving.isLoading} submitDisabled={Boolean(department) && !people} message={submit.message || unread} submitLabel={item ? "Save crew" : "Add crew"} onClose={onClose} onSubmit={submit.submit} />;
}
