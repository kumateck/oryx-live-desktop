import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useEditActionMutation, useFindingsQuery, useGiveActionMutation } from "../api/action-api";
import { reportAudit } from "../api/report-api";
import { useResponsiblePeople } from "../hooks/use-choices";
import { useDiscard } from "../hooks/use-discard";
import { actionKeys, dayDate, dayValue } from "../lib/actions";
import type { FollowedRecord } from "../lib/records";
import { actionFormSchema, findingsSchema, type Action, type ActionValues } from "../schemas/action-schema";

const wide = "md:col-span-2";
/** An audit is an inspection of another kind on the server. */
const belongsTo = { report: "reportId", inspection: "inspectionId", audit: "inspectionId", regulation: "regulationId", licence: "licenceId" } as const;
/** Gives somebody an action on a record, or changes one. */
export function ActionDialog({ record, action = null, finding = null, onClose }: { record: Pick<FollowedRecord, "on" | "id" | "number"> & Partial<Pick<FollowedRecord, "notResponsible">>; action?: Action | null; finding?: SelectOption | null; onClose: () => void }) {
  // Kept from when the dialog opened: a change by somebody else since then must be refused, not overwritten.
  const [before] = useState(() => action ? { version: action.version, responsibleId: action.responsibleId, dueDate: action.dueDate.slice(0, 10) } : null);
  const [give] = useGiveActionMutation(), [edit] = useEditActionMutation();
  const permission = usePermissionAction(action ? actionKeys.edit : actionKeys.give);
  const everybody = useResponsiblePeople(), excluded = record.notResponsible ?? [], people = everybody.filter((person) => !excluded.includes(person.value));
  const found = useFindingsQuery(record);
  const findings = useMemo(() => { const parsed = findingsSchema.safeParse(found.data); return parsed.success ? parsed.data.map((item) => ({ value: item.id, label: item.title })) : []; }, [found.data]);
  const schema = useMemo(() => actionFormSchema(before, dayValue), [before]);
  const [now] = useState<SelectOption | null>(() => action ? { value: action.responsibleId, label: action.responsible ?? "Unnamed" } : null);
  const form = useForm<ActionValues>({ resolver: zodResolver(schema), defaultValues: { title: action?.title ?? "", description: action?.description ?? "", finding: action?.findingId ? { value: action.findingId, label: action.finding ?? "Unnamed" } : finding, responsible: now, dueDate: action ? dayDate(action.dueDate) : null, reason: "" } });
  const [responsible, dueDate] = useWatch({ control: form.control, name: ["responsible", "dueDate"] });
  const moved = before !== null && (responsible?.value !== before.responsibleId || (dueDate !== null && dayValue(dueDate) !== before.dueDate));
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields: WizardField<ActionValues>[] = [
    { type: InputTypes.TEXT, name: "title", label: "What must be done", required: true, className: wide, description: "The responsible person reads this. Do not write the names of people who were hurt." },
    { type: InputTypes.TEXTAREA, name: "description", label: "Description", rows: 3, className: wide },
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "responsible", label: "Responsible person", required: true, options: now && !people.some((person) => person.value === now.value) ? [now, ...people] : people, placeholder: "Choose who must do it", ...(excluded.length ? { description: "The auditors of this audit are not in the list. The EHS rules decide that." } : {}) },
    { type: InputTypes.DATE, name: "dueDate", label: "Due date", required: true },
    ...(record.on === "regulation" || record.on === "licence" ? [] : [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "finding", label: "For a finding", options: findings, placeholder: "Not for one finding", className: wide }] satisfies WizardField<ActionValues>[]),
    ...(moved ? [{ type: InputTypes.TEXTAREA, name: "reason", label: "Reason for another person or due date", required: true, rows: 2, className: wide }] satisfies WizardField<ActionValues>[] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || !values.responsible || !values.dueDate) return;
    setBusy(true);
    const sent = { title: values.title, description: values.description || null, findingId: values.finding?.value ?? null, responsibleId: values.responsible.value, dueDate: dayValue(values.dueDate) };
    const result = action && before ? await edit({ ...reportAudit, id: action.id, domainEntitiesEhsUpdateEhsActionRequest: { ...sent, reason: moved ? values.reason : null, version: before.version } })
      : await give({ ...reportAudit, domainEntitiesEhsCreateEhsActionRequest: { ...sent, [belongsTo[record.on]]: record.id } });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(action ? "Action saved" : "Action given");
    onClose();
  });
  return <FormDialog allowed={permission.allowed} title={action ? `Edit ${action.number}` : "Give an action"} description={action ? "Every change is kept in the history." : `Somebody must do this for ${record.number}. They get a message about it.`} form={form} fields={fields} submitLabel={action ? "Save action" : "Give action"} busy={busy} message={message} footnote={notice}
    onClose={close} onSubmit={(event) => { void submit(event); }} />;
}
