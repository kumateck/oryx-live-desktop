import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { regulationAudit, useAddRegulationMutation, useEditRegulationMutation } from "../api/compliance-api";
import { openChoices, optionOf, withKept } from "../hooks/use-choices";
import { personOption, useRegulationOptions } from "../hooks/use-compliance-options";
import { useDiscard } from "../hooks/use-discard";
import { regulationKeys } from "../lib/compliance";
import { regulationFormSchema, type Regulation, type RegulationValues } from "../schemas/compliance-schema";

const wide = "md:col-span-2";
/** Adds a regulation, or changes one in force. */
export function RegulationDialog({ regulation = null, onAdded, onClose }: { regulation?: Regulation | null; onAdded?: (id: string) => void; onClose: () => void }) {
  // Kept from when the dialog opened: a change by somebody else since then must be refused, not overwritten.
  const [before] = useState(regulation);
  const [had] = useState(() => ({ person: before ? [{ value: before.responsibleId, label: before.responsible ?? "Unnamed" }] : [], sites: (before?.sites ?? []).map(optionOf) }));
  const [add] = useAddRegulationMutation(), [edit] = useEditRegulationMutation();
  const permission = usePermissionAction(before ? regulationKeys.edit : regulationKeys.create), options = useRegulationOptions();
  const form = useForm<RegulationValues>({ resolver: zodResolver(regulationFormSchema), defaultValues: {
    title: before?.title ?? "", reference: before?.reference ?? "", types: (before?.types ?? []).map(optionOf), governingBody: before?.governingBody ? optionOf(before.governingBody) : null, requirements: before?.requirements ?? "", sites: had.sites, responsible: had.person[0] ?? null, notes: before?.notes ?? "" } });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields: WizardField<RegulationValues>[] = [
    { type: InputTypes.TEXT, name: "title", label: "Title", required: true, className: wide, placeholder: "For example: Fire safety in factories" },
    { type: InputTypes.TEXT, name: "reference", label: "Reference", required: true, placeholder: "For example: the number of the act", description: "No two regulations have the same one." },
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "governingBody", label: "Governing body", options: openChoices(options?.governingBodies ?? [], before?.governingBody ? [before.governingBody] : []), placeholder: "Not set", description: "The choices are kept under EHS lists." },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "types", label: "Types", required: true, options: openChoices(options?.types ?? [], before?.types), placeholder: "Choose one or more", className: wide },
    { type: InputTypes.TEXTAREA, name: "requirements", label: "What it asks of the company", rows: 3, className: wide },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "sites", label: "Sites", options: withKept((options?.sites ?? []).map(optionOf), had.sites), placeholder: "All sites", description: "Leave empty when it applies everywhere." },
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "responsible", label: "Looked after by", required: true, options: withKept((options?.people ?? []).map(personOption), had.person), placeholder: "Choose a person", description: "They are reminded of the next check." },
    { type: InputTypes.TEXTAREA, name: "notes", label: "Notes", rows: 2, className: wide },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || !values.responsible) return;
    setBusy(true);
    const sent = { title: values.title, reference: values.reference, typeIds: values.types.map((type) => type.value), governingBodyId: values.governingBody?.value ?? null, requirements: values.requirements || null, siteIds: values.sites.map((site) => site.value), responsibleId: values.responsible.value, notes: values.notes || null };
    const result = before ? await edit({ ...regulationAudit, id: before.id, domainEntitiesEhsUpdateEhsRegulationRequest: { ...sent, version: before.version } }) : await add({ ...regulationAudit, domainEntitiesEhsSaveEhsRegulationRequest: sent });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(before ? "Regulation saved" : "Regulation added");
    onClose();
    if (!before) onAdded?.(String(result.data));
  });
  return <FormDialog wide allowed={permission.allowed && Boolean(options)} title={before ? `Edit ${before.reference}` : "New regulation"} description={before ? "Every change is kept in the history." : "Afterwards somebody checks whether the company meets it."} form={form} fields={fields}
    submitLabel={before ? "Save regulation" : "Add regulation"} busy={busy} message={message} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}
