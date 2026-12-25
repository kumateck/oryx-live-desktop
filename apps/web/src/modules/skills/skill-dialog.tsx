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
import { namesSchema, skillPermissions, trainingApi, type Skill } from "@/shared/training/training-api";

const option = z.object({ value: z.string().min(1), label: z.string() });
const validFor = "Enter 1 to 120 months, or leave it blank";
export const skillFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the skill").max(200, "Keep the name under 200 characters"),
  description: z.string().max(1000, "Keep the description under 1000 characters"),
  validMonths: z.number().int(validFor).min(1, validFor).max(120, validFor).or(z.nan()),
  isSupervisory: z.boolean(), isSafetyCertificate: z.boolean(), usuallyIssuedBy: z.string().trim().max(200, "Keep it under 200 characters"), operations: z.array(option),
});
type Values = z.infer<typeof skillFormSchema>;

export function SkillDialog({ item, onClose }: { item: Skill | null; onClose: () => void }) {
  const [save, saving] = trainingApi.useSaveSkillMutation();
  const permission = usePermissionAction(item ? skillPermissions.edit : skillPermissions.add);
  const query = trainingApi.useSkillOperationsQuery();
  const operations = useMemo(() => { const parsed = namesSchema.safeParse(query.data ?? []); return parsed.success ? parsed.data.map((row) => ({ value: row.id, label: row.name })) : null; }, [query.data]);
  const form = useForm<Values>({ resolver: zodResolver(skillFormSchema), defaultValues: {
    name: item?.name ?? "", description: item?.description ?? "", validMonths: item?.validMonths ?? Number.NaN, isSupervisory: item?.isSupervisory ?? false,
    isSafetyCertificate: item?.isSafetyCertificate ?? false, usuallyIssuedBy: item?.usuallyIssuedBy ?? "",
    operations: (item?.operations ?? []).map((row) => ({ value: row.id, label: row.name })) } });
  const fields: WizardField<Values>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Skill", required: true, placeholder: "Tablet press operator" },
    { type: InputTypes.NUMBER, name: "validMonths", label: "Training lasts (months)", min: 1, max: 120, description: "Leave blank if it never runs out." },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "operations", label: "Batch steps that need it", className: "md:col-span-2", options: operations ?? [],
      placeholder: query.isLoading ? "Loading steps…" : "Select steps", description: "A step can need more than one skill. Whoever signs it must hold them all." },
    { type: InputTypes.SWITCH, name: "isSupervisory", label: "Holders count as supervisors", description: "Used when a shift needs a number of supervisors." },
    { type: InputTypes.SWITCH, name: "isSafetyCertificate", label: "Safety certificate", description: "The EHS team then sees who holds it, records it and gets a message before it ends." },
    { type: InputTypes.TEXT, name: "usuallyIssuedBy", label: "Usually issued by", className: "md:col-span-2", placeholder: "The body or company that gives it", description: "Filled in for you when somebody records it." },
    { type: InputTypes.TEXTAREA, name: "description", label: "Description", rows: 2, className: "md:col-span-2" },
  ];
  const submit = useSave<Values>((values) => save({ id: item?.id ?? null, body: { name: values.name, description: values.description.trim() || null, isSupervisory: values.isSupervisory,
    isSafetyCertificate: values.isSafetyCertificate, usuallyIssuedBy: values.usuallyIssuedBy,
    validMonths: Number.isNaN(values.validMonths) ? null : values.validMonths, operationIds: values.operations.map((row) => row.value) } }),
  item ? "Skill updated" : "Skill added", onClose, permission.check);
  const unread = query.error ? apiErrorMessage(query.error) : query.data && !operations ? "The server returned steps the app could not read." : "";
  return <SettingsFormDialog title={item ? `Edit ${item.name}` : "Add a skill"} description="Something a person must be trained to do before working on it." form={form} fields={fields} saving={saving.isLoading}
    submitDisabled={!operations || query.isLoading || Boolean(query.error)} message={submit.message || unread} submitLabel={item ? "Save skill" : "Add skill"} onClose={onClose} onSubmit={submit.submit} />;
}
