import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { departmentApi, departmentAudit } from "@/modules/departments/departments";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { day } from "@/shared/shifts/calendar";
import { addDocuments, documentAccept, largestDocument } from "@/shared/training/record-files";
import { skillOptionsSchema, trainingApi, trainingPermissions, traineesSchema } from "@/shared/training/training-api";

const option = z.object({ value: z.string().min(1), label: z.string() });
const chosen = (message: string) => option.nullable().refine((value): boolean => Boolean(value), message);
export const trainingFormSchema = z.object({
  skill: chosen("Choose the skill"), department: chosen("Choose the department"), people: z.array(option).min(1, "Choose who was trained"),
  completedOn: z.date().nullable().refine((value): boolean => Boolean(value), "Choose the day it was completed"), expiresOn: z.date().nullable(),
  documentNumber: z.string().max(100, "Keep the number under 100 characters"), issuedBy: z.string().max(200, "Keep the issuer under 200 characters"), files: z.array(z.instanceof(File)),
  trainer: z.string().max(200, "Keep the trainer under 200 characters"), note: z.string().max(1000, "Keep the note under 1000 characters"),
}).refine((values) => !values.completedOn || !values.expiresOn || values.expiresOn >= values.completedOn, { path: ["expiresOn"], message: "This must be on or after the day it was completed" });
type Values = z.infer<typeof trainingFormSchema>;

/** One training, recorded for everyone who took it. */
export function RecordTrainingDialog({ onClose }: { onClose: () => void }) {
  const [save, saving] = trainingApi.useRecordTrainingMutation();
  const permission = usePermissionAction(trainingPermissions.add);
  const form = useForm<Values>({ resolver: zodResolver(trainingFormSchema), defaultValues: { skill: null, department: null, people: [], completedOn: new Date(), expiresOn: null, documentNumber: "", issuedBy: "", files: [], trainer: "", note: "" } });
  const [department, skill, chosenPeople] = useWatch({ control: form.control, name: ["department", "skill", "people"] });
  const [addFile] = trainingApi.useAddTrainingFileMutation();
  const [adding, setAdding] = useState(false);
  const skillQuery = trainingApi.useSkillOptionsQuery();
  const departments = departmentApi.useGetApiV1DepartmentQuery({ ...departmentAudit, page: 1, pageSize: 500 });
  const trainees = trainingApi.useTraineesQuery(department?.value ?? "", { skip: !department });
  const skills = useMemo(() => { const parsed = skillOptionsSchema.safeParse(skillQuery.data ?? []); return parsed.success ? parsed.data : []; }, [skillQuery.data]);
  const people = useMemo(() => { const parsed = traineesSchema.safeParse(trainees.currentData ?? []); return parsed.success ? parsed.data.map((row) => ({ value: row.id, label: row.staffNumber ? `${row.name} · ${row.staffNumber}` : row.name })) : null; }, [trainees.currentData]);
  const months = skills.find((row) => row.id === skill?.value)?.validMonths ?? null;
  const issuer = skills.find((row) => row.id === skill?.value)?.usuallyIssuedBy ?? "";
  // Follows the chosen skill until somebody types another issuer.
  useEffect(() => { if (!form.getFieldState("issuedBy").isDirty) form.setValue("issuedBy", issuer); }, [form, issuer]);
  const offeredIds = new Set((people ?? []).map((row) => row.value));
  const several = chosenPeople.filter((row) => offeredIds.has(row.value)).length > 1;
  const today = new Date();
  const fields: WizardField<Values>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "skill", label: "Skill", required: true, placeholder: skillQuery.isLoading ? "Loading skills…" : "Select skill", options: skills.map((row) => ({ value: row.id, label: row.name })) },
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "department", label: "Department", required: true, placeholder: departments.isLoading ? "Loading departments…" : "Select department",
      options: (departments.data?.data ?? []).flatMap((row) => row.id && row.name ? [{ value: row.id, label: row.name }] : []) },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "people", label: "People trained", required: true, disabled: !department || !people, className: "md:col-span-2", options: people ?? [],
      placeholder: !department ? "Choose the department first" : trainees.isFetching ? "Loading people…" : "Select people" },
    { type: InputTypes.DATE, name: "completedOn", label: "Completed on", required: true, maxDate: today },
    { type: InputTypes.DATE, name: "expiresOn", label: "Last valid day", description: !skill ? "Leave blank to use the skill's own period." : months === null ? "Leave blank if it does not run out." : `Leave blank for ${months} ${months === 1 ? "month" : "months"} after it was completed.` },
    { type: InputTypes.TEXT, name: "issuedBy", label: "Issued by", placeholder: "The body or company on the certificate" },
    { type: InputTypes.TEXT, name: "documentNumber", label: "Certificate number", ...(several ? { description: "Everybody chosen gets this number. Record people one at a time when each has their own." } : {}) },
    { type: InputTypes.TEXT, name: "trainer", label: "Trainer or provider", className: "md:col-span-2" },
    { type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, className: "md:col-span-2" },
    ...(several ? [] : [{ type: InputTypes.UPLOAD, mode: "multiple", name: "files", label: "Files", accept: documentAccept, maxSizeBytes: largestDocument, className: "md:col-span-2", description: "The certificate as a photo, PDF, .docx or .xlsx, up to 10 MB each." }] satisfies WizardField<Values>[]),
  ];
  const submit = useSave<Values>(async (values) => {
    if (!values.skill || !values.completedOn) return {};
    // Changing the department leaves people chosen from the one before; only those offered now are sent.
    const result = await save({ skillId: values.skill.value, employeeIds: values.people.map((row) => row.value).filter((id) => offeredIds.has(id)), completedOn: `${day(values.completedOn)}T00:00:00Z`,
      expiresOn: values.expiresOn ? `${day(values.expiresOn)}T00:00:00Z` : null, documentNumber: values.documentNumber.trim() || null, issuedBy: values.issuedBy.trim() || null, trainer: values.trainer.trim() || null, note: values.note.trim() || null });
    const recordId = "data" in result && result.data?.length === 1 ? result.data[0] : undefined;
    if (!recordId || several || !values.files.length) return result;
    setAdding(true);
    const { message } = await addDocuments(values.files, async (file) => { const added = await addFile({ recordId, file }); return "error" in added ? apiErrorMessage(added.error) : null; });
    setAdding(false);
    // The training is saved. Recording it again to try the file again would make a second record.
    if (message) toast.error("Not every file was added. Add it again from the record's menu", { description: message });
    return result;
  }, "Training recorded", onClose, permission.check);
  const failure = skillQuery.error ?? trainees.error;
  return <SettingsFormDialog title="Record training" description="Earlier training in the same skill is kept and marked as replaced." form={form} fields={fields} saving={saving.isLoading || adding} submitDisabled={Boolean(department) && !trainees.currentData}
    message={submit.message || (failure ? apiErrorMessage(failure) : people ? "" : "The server returned people the app could not read.")} submitLabel="Record training" onClose={onClose} onSubmit={submit.submit} />;
}
