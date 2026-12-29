import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { choiceSchema } from "@/shared/hr/hr-records";
import { checklistPermissions as keys, leaversApi, type LeaverChecklist } from "@/shared/hr/leavers-api";

const schema = z.object({ name: z.string().trim().min(1, "Enter what must be returned or signed off").max(200, "Keep this under 200 characters"), department: choiceSchema.nullable() });
type Values = z.infer<typeof schema>;

/** Adds a line at the end, or changes the one at `index`. The list is saved as a whole. */
export function ChecklistLineDialog({ checklist, index, onClose }: { checklist: LeaverChecklist; index: number | null; onClose: () => void }) {
  const [save, saving] = leaversApi.useSaveLeaverChecklistMutation();
  const permission = usePermissionAction(keys.manage);
  const line = index === null ? null : checklist.items[index] ?? null;
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: line?.name ?? "", department: line?.departmentId ? { value: line.departmentId, label: line.department ?? "Unnamed department" } : null } });
  const fields: WizardField<Values>[] = [
    { type: InputTypes.TEXT, name: "name", label: "To return or sign off", required: true, placeholder: "Laptop and phone returned" },
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "department", label: "Signed off by", placeholder: "Human resources", options: checklist.departments.map((row) => ({ value: row.id, label: row.name })), description: "Leave blank for human resources." },
  ];
  const submit = useSave<Values>((values) => {
    const next = { name: values.name, departmentId: values.department?.value ?? null };
    const items = checklist.items.map(({ name, departmentId }) => ({ name, departmentId }));
    return save(index === null ? [...items, next] : items.map((item, at) => at === index ? next : item));
  }, index === null ? "Line added" : "Line updated", onClose, permission.check);
  return <SettingsFormDialog title={index === null ? "Add a line" : "Edit line"} description="People who are already leaving keep the checklist they started with." form={form} fields={fields} saving={saving.isLoading} message={submit.message}
    submitLabel={index === null ? "Add line" : "Save line"} onClose={onClose} onSubmit={submit.submit} />;
}
