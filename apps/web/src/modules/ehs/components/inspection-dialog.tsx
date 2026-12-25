import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { SelectOption, WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { inspectionAudit, useEditInspectionMutation, useGiveInspectionMutation } from "../api/inspection-api";
import { optionOf, useChecklistChoices, useEhsOptions, useInspectors } from "../hooks/use-choices";
import { useDiscard } from "../hooks/use-discard";
import { dayDate, dayValue } from "../lib/actions";
import { answerPath, inspectionKeys } from "../lib/inspections";
import { ehsPermissions } from "../lib/ehs";
import { inspectionFormSchema, type Inspection, type InspectionValues } from "../schemas/inspection-schema";

const wide = "md:col-span-2";
/** Gives somebody an inspection, or changes one that is not submitted. */
export function InspectionDialog({ inspection = null, onClose }: { inspection?: Inspection | null; onClose: () => void }) {
  // Kept from when the dialog opened: a change by somebody else since then must be refused, not overwritten.
  const [before] = useState(() => inspection ? { version: inspection.version, inspectorId: inspection.inspectorId, dueDate: inspection.dueDate.slice(0, 10) } : null);
  const [now] = useState<SelectOption | null>(() => inspection ? { value: inspection.inspectorId, label: inspection.inspector ?? "Unnamed" } : null);
  const [give] = useGiveInspectionMutation(), [edit] = useEditInspectionMutation();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const { has } = useAccess();
  const permission = usePermissionAction(before ? inspectionKeys.edit : inspectionKeys.create);
  const people = useInspectors(), checklists = useChecklistChoices(before !== null);
  const { options } = useEhsOptions();
  const schema = useMemo(() => inspectionFormSchema(before, dayValue), [before]);
  const form = useForm<InspectionValues>({ resolver: zodResolver(schema), defaultValues: { title: inspection?.title ?? "", checklist: null, sites: (inspection?.sites ?? []).map(optionOf), doItNow: false, inspector: now, dueDate: inspection ? dayDate(inspection.dueDate) : null, notes: inspection?.notes ?? "", reason: "" } });
  const [doItNow, inspector, dueDate] = useWatch({ control: form.control, name: ["doItNow", "inspector", "dueDate"] });
  const moved = before !== null && (inspector?.value !== before.inspectorId || (dueDate !== null && dayValue(dueDate) !== before.dueDate));
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  // A site that was removed later stays on the inspection until somebody takes it off.
  const sites = (options?.sites ?? []).map(optionOf), kept = (inspection?.sites ?? []).filter((site) => !sites.some((item) => item.value === site.id)).map(optionOf);
  const fields: WizardField<InspectionValues>[] = [
    { type: InputTypes.TEXT, name: "title", label: "Title", required: true, className: wide, placeholder: "For example: monthly round of the warehouse" },
    ...(before ? [] : [{ type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "checklist", label: "Checklist", required: true, options: checklists, placeholder: "Choose the checklist", className: wide, description: "The inspection keeps the questions as they are now." }] satisfies WizardField<InspectionValues>[]),
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "sites", label: "Sites", required: true, options: [...sites, ...kept], placeholder: "Choose one or more", className: wide },
    ...(!before && user && has(ehsPermissions.ownWork) ? [{ type: InputTypes.SWITCH, name: "doItNow", label: "I carry it out myself now", className: wide }] satisfies WizardField<InspectionValues>[] : []),
    ...(doItNow ? [] : [
      { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "inspector", label: "Inspector", required: true, options: now && !people.some((person) => person.value === now.value) ? [now, ...people] : people, placeholder: "Choose who carries it out" },
      { type: InputTypes.DATE, name: "dueDate", label: "Due date", required: true },
    ] satisfies WizardField<InspectionValues>[]),
    { type: InputTypes.TEXTAREA, name: "notes", label: "Notes for the inspector", rows: 3, className: wide },
    ...(moved ? [{ type: InputTypes.TEXTAREA, name: "reason", label: "Reason for another inspector or due date", required: true, rows: 2, className: wide }] satisfies WizardField<InspectionValues>[] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    const inspectorId = values.doItNow ? user?.id : values.inspector?.value, day = values.doItNow ? new Date() : values.dueDate;
    if (denied || !inspectorId || !day) return;
    setBusy(true);
    const sent = { title: values.title, siteIds: values.sites.map((site) => site.value), inspectorId, dueDate: dayValue(day), notes: values.notes || null };
    const result = inspection && before ? await edit({ ...inspectionAudit, id: inspection.id, domainEntitiesEhsUpdateEhsInspectionRequest: { ...sent, reason: moved ? values.reason : null, version: before.version } })
      : await give({ ...inspectionAudit, domainEntitiesEhsCreateEhsInspectionRequest: { ...sent, checklistId: values.checklist?.value ?? "" } });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(inspection ? "Inspection saved" : values.doItNow ? "Inspection started" : "Inspection given");
    onClose();
    if (values.doItNow) void navigate(answerPath(String(result.data)));
  });
  return <FormDialog allowed={permission.allowed && Boolean(options)} title={inspection ? `Edit ${inspection.number}` : "New inspection"} description={inspection ? "Answers already given stay. Every change is kept in the history." : "The inspector gets a message and answers the questions of the checklist."} form={form} fields={fields}
    submitLabel={inspection ? "Save inspection" : doItNow ? "Start inspection" : "Give inspection"} busy={busy} message={message} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}
