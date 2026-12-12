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
import { chosen, dated, peopleSchema, personOptions, sentDay, writtenDay } from "@/shared/hr/hr-records";
import { CaseKind, caseKinds, staffCasePermissions as keys, staffCasesApi, type StaffCase } from "@/shared/hr/staff-cases-api";

const schema = z.object({
  kind: z.string().nullable().refine((value): boolean => Boolean(value), "Choose discipline or grievance"), employee: chosen("Choose the person"), happenedOn: dated("Choose the day"),
  title: z.string().trim().min(1, "Give the case a title").max(200, "Keep the title under 200 characters"), details: z.string().trim().min(1, "Write what happened").max(4000, "Keep this under 4000 characters"),
});
type Values = z.infer<typeof schema>;
const kindOf = (value: string | null) => value === String(CaseKind.Grievance) ? CaseKind.Grievance : CaseKind.Discipline;

/** Opens a case, or corrects one that is not decided. The person and the kind stay as opened. */
export function CaseDialog({ item, onClose }: { item: StaffCase | null; onClose: () => void }) {
  const [create, creating] = staffCasesApi.useCreateStaffCaseMutation();
  const [update, updating] = staffCasesApi.useUpdateStaffCaseMutation();
  const permission = usePermissionAction(item ? keys.edit : keys.add);
  const query = staffCasesApi.useStaffCasePeopleQuery(undefined, { skip: item !== null });
  const people = useMemo(() => { const parsed = peopleSchema.safeParse(query.data); return query.data && parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { kind: item ? String(item.kind) : null, employee: item ? { value: item.employeeId, label: item.employeeName } : null,
    happenedOn: item ? writtenDay(item.happenedOn) : new Date(), title: item?.title ?? "", details: item?.details ?? "" } });
  const grievance = kindOf(useWatch({ control: form.control, name: "kind" })) === CaseKind.Grievance;
  const fields: WizardField<Values>[] = [
    ...(item ? [] : [
      { type: InputTypes.RADIO, name: "kind", label: "Kind of case", required: true, className: "md:col-span-2", options: caseKinds.map((label, value) => ({ value: String(value), label })) },
      { type: InputTypes.SELECT, mode: "single", source: "sync", name: "employee", label: grievance ? "Who raised it" : "Who it is about", required: true, className: "md:col-span-2", placeholder: query.isLoading ? "Loading people…" : "Select employee", options: personOptions(people ?? []) },
    ] satisfies WizardField<Values>[]),
    { type: InputTypes.TEXT, name: "title", label: "Title", required: true }, { type: InputTypes.DATE, name: "happenedOn", label: "Happened on", required: true, maxDate: new Date() },
    { type: InputTypes.TEXTAREA, name: "details", label: "What happened", required: true, rows: 6, className: "md:col-span-2" },
  ];
  const submit = useSave<Values>(async (values) => {
    if (!values.employee || !values.happenedOn) return {};
    const body = { kind: kindOf(values.kind), employeeId: values.employee.value, title: values.title, details: values.details, happenedOn: sentDay(values.happenedOn) };
    return item ? update({ id: item.id, body }) : create(body);
  }, item ? "Case updated" : "Case opened", onClose, permission.check);
  const unread = item ? "" : query.error ? apiErrorMessage(query.error) : query.data && !people ? "The server returned people the app could not read." : "";
  return <SettingsFormDialog title={item ? "Edit case" : "Open a case"} description="The person named cannot see the case in Oryx, whatever their access." form={form} fields={fields} saving={creating.isLoading || updating.isLoading} submitDisabled={!item && !people}
    message={submit.message || unread} submitLabel={item ? "Save case" : "Open case"} onClose={onClose} onSubmit={submit.submit} />;
}
