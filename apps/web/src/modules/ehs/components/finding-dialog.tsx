import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useAddFindingMutation, useEditFindingMutation } from "../api/action-api";
import { reportAudit } from "../api/report-api";
import { openChoices, optionOf, useEhsOptions } from "../hooks/use-choices";
import { useDiscard } from "../hooks/use-discard";
import { findingKeys } from "../lib/actions";
import { findingSchema, type Finding, type FindingValues } from "../schemas/action-schema";
import type { Report } from "../schemas/report-schema";

const wide = "md:col-span-2";
const valuesOf = (finding: Finding | null, report: Report): FindingValues => ({
  title: finding?.title ?? "", description: finding?.description ?? "", type: finding ? optionOf(finding.type) : null, sites: (finding ? finding.sites : report.site ? [report.site] : []).map(optionOf),
  cause: finding?.cause ?? "", causeTypes: (finding?.causeTypes ?? []).map(optionOf), effect: finding?.effect ?? "", effectTypes: (finding?.effectTypes ?? []).map(optionOf), criteria: finding?.criteria ?? "", recommendation: finding?.recommendation ?? "",
});

/** Adds a finding, or changes one. It is a part of the report, so the report's version guards it. */
export function FindingDialog({ report, finding, onClose }: { report: Report; finding: Finding | null; onClose: () => void }) {
  const [version] = useState(report.version);
  const { options } = useEhsOptions();
  const [add] = useAddFindingMutation(), [edit] = useEditFindingMutation();
  const permission = usePermissionAction(finding ? findingKeys.edit : findingKeys.add);
  const form = useForm<FindingValues>({ resolver: zodResolver(findingSchema), defaultValues: valuesOf(finding, report) });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields = useMemo<WizardField<FindingValues>[]>(() => [
    { type: InputTypes.TEXT, name: "title", label: "Title", required: true, className: wide },
    { type: InputTypes.TEXTAREA, name: "description", label: "Description", required: true, rows: 3, className: wide, description: "Everybody who may see this record can read it. Do not write the names of people who were hurt." },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "type", label: "Type", required: true, options: openChoices(options?.findingTypes ?? [], finding ? [finding.type] : []), placeholder: "Choose the type" },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "sites", label: "Sites", options: (options?.sites ?? []).map(optionOf), placeholder: "Choose one or more" },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "causeTypes", label: "Cause types", options: openChoices(options?.causeTypes ?? [], finding?.causeTypes), placeholder: "Choose one or more" },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "effectTypes", label: "Effect types", options: openChoices(options?.effectTypes ?? [], finding?.effectTypes), placeholder: "Choose one or more" },
    { type: InputTypes.TEXTAREA, name: "cause", label: "Cause", rows: 2 }, { type: InputTypes.TEXTAREA, name: "effect", label: "Effect", rows: 2 },
    { type: InputTypes.TEXTAREA, name: "criteria", label: "Criteria", rows: 2, description: "The rule or standard it is measured against." }, { type: InputTypes.TEXTAREA, name: "recommendation", label: "Recommendation", rows: 2 },
  ], [options, finding]);
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    const sent = { title: values.title, description: values.description, typeId: values.type?.value ?? "", siteIds: values.sites.map((site) => site.value), cause: values.cause || null, causeTypeIds: values.causeTypes.map((type) => type.value),
      effect: values.effect || null, effectTypeIds: values.effectTypes.map((type) => type.value), criteria: values.criteria || null, recommendation: values.recommendation || null, version };
    const result = finding ? await edit({ ...reportAudit, id: finding.id, domainEntitiesEhsSaveEhsFindingRequest: sent }) : await add({ ...reportAudit, domainEntitiesEhsCreateEhsFindingRequest: { ...sent, reportId: report.id } });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(finding ? "Finding saved" : "Finding added");
    onClose();
  });
  return <FormDialog wide allowed={permission.allowed && Boolean(options)} title={finding ? "Edit finding" : "Add finding"} description={`A finding of ${report.number}. Every change is kept in the history.`} form={form} fields={fields} submitLabel={finding ? "Save finding" : "Add finding"} busy={busy} message={message} footnote={notice}
    onClose={close} onSubmit={(event) => { void submit(event); }} />;
}
