import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { SelectOption, WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { licenceAudit, useAddLicenceMutation, useEditLicenceMutation } from "../api/compliance-api";
import { openChoices, optionOf, withKept } from "../hooks/use-choices";
import { personOption, useLicenceOptions } from "../hooks/use-compliance-options";
import { useDiscard } from "../hooks/use-discard";
import { licenceKeys } from "../lib/compliance";
import { licenceFormSchema, type Licence, type LicenceValues } from "../schemas/compliance-schema";

const wide = "md:col-span-2";
/** Adds a licence or permit, or changes one that is still needed. `under` is the regulation it is added from. */
export function LicenceDialog({ licence = null, under = null, onAdded, onClose }: { licence?: Licence | null; under?: SelectOption | null; onAdded?: (id: string) => void; onClose: () => void }) {
  // Kept from when the dialog opened: a change by somebody else since then must be refused, not overwritten.
  const [before] = useState(licence);
  const [had] = useState(() => ({ person: before ? [{ value: before.responsibleId, label: before.responsible ?? "Unnamed" }] : [], sites: (before?.sites ?? []).map(optionOf), regulation: before?.regulation ? [optionOf(before.regulation)] : under ? [under] : [] }));
  const [add] = useAddLicenceMutation(), [edit] = useEditLicenceMutation();
  const permission = usePermissionAction(before ? licenceKeys.edit : licenceKeys.create), options = useLicenceOptions();
  const form = useForm<LicenceValues>({ resolver: zodResolver(licenceFormSchema), defaultValues: {
    name: before?.name ?? "", regulation: had.regulation[0] ?? null, issuedBy: before?.issuedBy ? optionOf(before.issuedBy) : null, sites: had.sites, responsible: had.person[0] ?? null, notes: before?.notes ?? "" } });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields: WizardField<LicenceValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true, className: wide, placeholder: "For example: Fire certificate" },
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "regulation", label: "Regulation", options: withKept((options?.regulations ?? []).map(optionOf), had.regulation), placeholder: "Not for one regulation", className: wide, description: "When the licence runs out, this regulation is no longer met." },
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "issuedBy", label: "Issued by", options: openChoices(options?.governingBodies ?? [], before?.issuedBy ? [before.issuedBy] : []), placeholder: "Not set", description: "The choices are the governing bodies under EHS lists." },
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "responsible", label: "Looked after by", required: true, options: withKept((options?.people ?? []).map(personOption), had.person), placeholder: "Choose a person", description: "They are warned before it ends." },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "sites", label: "Sites", options: withKept((options?.sites ?? []).map(optionOf), had.sites), placeholder: "All sites", className: wide, description: "Leave empty when it counts everywhere." },
    { type: InputTypes.TEXTAREA, name: "notes", label: "Notes", rows: 2, className: wide },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || !values.responsible) return;
    setBusy(true);
    const sent = { name: values.name, regulationId: values.regulation?.value ?? null, issuedById: values.issuedBy?.value ?? null, siteIds: values.sites.map((site) => site.value), responsibleId: values.responsible.value, notes: values.notes || null };
    const result = before ? await edit({ ...licenceAudit, id: before.id, domainEntitiesEhsUpdateEhsLicenceRequest: { ...sent, version: before.version } }) : await add({ ...licenceAudit, domainEntitiesEhsSaveEhsLicenceRequest: sent });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(before ? "Licence saved" : "Licence added");
    onClose();
    if (!before) onAdded?.(String(result.data));
  });
  return <FormDialog wide allowed={permission.allowed && Boolean(options)} title={before ? `Edit ${before.name}` : "New licence"} description={before ? "Every change is kept in the history." : "A licence or permit of the company. Afterwards record the days it counts."} form={form} fields={fields}
    submitLabel={before ? "Save licence" : "Add licence"} busy={busy} message={message} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}
