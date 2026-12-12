import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { choiceSchema, sentDayOrNull, writtenDay } from "@/shared/hr/hr-records";
import { recruitmentApi, vacancyChoicesSchema, vacancyPermissions as keys, type Vacancy } from "@/shared/hr/recruitment-api";

const schema = z.object({ requisition: choiceSchema.nullable(), closingDate: z.date().nullable(), description: z.string().max(4000, "Keep the description under 4000 characters") });
const newSchema = schema.refine((values) => Boolean(values.requisition), { path: ["requisition"], message: "Choose the staff requisition" });
type Values = z.infer<typeof schema>;

/** Opens a vacancy from an approved staff requisition, or changes an open one. */
export function VacancyDialog({ vacancy, onClose }: { vacancy: Vacancy | null; onClose: () => void }) {
  const [create, creating] = recruitmentApi.useCreateVacancyMutation();
  const [update, updating] = recruitmentApi.useUpdateVacancyMutation();
  const permission = usePermissionAction(vacancy ? keys.edit : keys.add);
  const query = recruitmentApi.useVacancyChoicesQuery(undefined, { skip: vacancy !== null });
  const choices = useMemo(() => { const parsed = vacancyChoicesSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<Values>({ resolver: zodResolver(vacancy ? schema : newSchema), defaultValues: { requisition: null, closingDate: writtenDay(vacancy?.closingDate), description: vacancy?.description ?? "" } });
  const fields: WizardField<Values>[] = [
    ...(vacancy ? [] : [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "requisition", label: "Staff requisition", required: true, className: "md:col-span-2",
      placeholder: query.isLoading ? "Loading requisitions…" : choices?.length ? "Select requisition" : "No approved requisition without a vacancy", description: "Only approved requisitions that have no vacancy yet are listed.",
      options: (choices ?? []).map((row) => ({ value: row.id, label: [row.designation, row.department, `${row.positions} needed`, row.neededBy ? `by ${formatDate(row.neededBy) ?? ""}` : null].filter(Boolean).join(" · ") })) } satisfies WizardField<Values>]),
    { type: InputTypes.DATE, name: "closingDate", label: "Applications close on", description: "Leave blank if it stays open." },
    { type: InputTypes.TEXTAREA, name: "description", label: "The job", rows: 6, className: "md:col-span-2", description: "Duties and what you are looking for." },
  ];
  const submit = useSave<Values>(async (values) => {
    const body = { description: values.description.trim() || null, closingDate: sentDayOrNull(values.closingDate) };
    if (vacancy) return update({ id: vacancy.id, ...body });
    return values.requisition ? create({ staffRequisitionId: values.requisition.value, ...body }) : {};
  }, vacancy ? "Vacancy updated" : "Vacancy opened", onClose, permission.check);
  return <SettingsFormDialog title={vacancy ? "Edit vacancy" : "Open a vacancy"} description="The position, department and number of people come from the staff requisition." form={form} fields={fields} saving={creating.isLoading || updating.isLoading}
    message={submit.message || (query.error ? apiErrorMessage(query.error) : query.data && !choices ? "The server returned requisitions the app could not read." : "")} submitLabel={vacancy ? "Save vacancy" : "Open vacancy"} onClose={onClose} onSubmit={submit.submit} />;
}
