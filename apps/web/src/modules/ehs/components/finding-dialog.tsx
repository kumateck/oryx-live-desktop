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
import type { FollowedRecord } from "../lib/records";
import { findingSchema, fullFindingSchema, type Finding, type FindingValues } from "../schemas/action-schema";

const wide = "md:col-span-2";
const questionsOf = (record: FollowedRecord) => record.questions.map((question, place) => ({ value: question.id, label: `${place + 1}. ${question.text}` }));
const valuesOf = (finding: Finding | null, record: FollowedRecord, questionId: string | null): FindingValues => ({
  title: finding?.title ?? "", description: finding?.description ?? "", type: finding ? optionOf(finding.type) : null, sites: (finding ? finding.sites : record.sites).map(optionOf), question: questionsOf(record).find((item) => item.value === (finding ? finding.questionId : questionId)) ?? null,
  cause: finding?.cause ?? "", causeTypes: (finding?.causeTypes ?? []).map(optionOf), effect: finding?.effect ?? "", effectTypes: (finding?.effectTypes ?? []).map(optionOf), criteria: finding?.criteria ?? "", recommendation: finding?.recommendation ?? "",
});

/** Adds a finding, or changes one. It is a part of its record, so the version of that guards it. `questionId` is the answer it follows from. */
export function FindingDialog({ record, finding, questionId = null, onClose }: { record: FollowedRecord; finding: Finding | null; questionId?: string | null; onClose: () => void }) {
  const [version] = useState(record.version);
  const { options } = useEhsOptions();
  const [add] = useAddFindingMutation(), [edit] = useEditFindingMutation();
  const permission = usePermissionAction(finding ? findingKeys.edit : findingKeys.add);
  const full = record.fullFindings;
  const form = useForm<FindingValues>({ resolver: zodResolver(full ? fullFindingSchema : findingSchema), defaultValues: valuesOf(finding, record, questionId) });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields = useMemo<WizardField<FindingValues>[]>(() => [
    { type: InputTypes.TEXT, name: "title", label: "Title", required: true, className: wide },
    { type: InputTypes.TEXTAREA, name: "description", label: "Description", required: true, rows: 3, className: wide, description: "Everybody who may see this record can read it. Do not write the names of people who were hurt." },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "type", label: "Type", required: true, options: openChoices(options?.findingTypes ?? [], finding ? [finding.type] : []), placeholder: "Choose the type" },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "sites", label: "Sites", required: full, options: (options?.sites ?? []).map(optionOf), placeholder: "Choose one or more" },
    ...(record.questions.length ? [{ type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "question", label: "Follows from the answer to", options: questionsOf(record), placeholder: "Not from one answer", className: wide }] satisfies WizardField<FindingValues>[] : []),
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "causeTypes", label: "Cause types", required: full, options: openChoices(options?.causeTypes ?? [], finding?.causeTypes), placeholder: "Choose one or more" },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "effectTypes", label: "Effect types", required: full, options: openChoices(options?.effectTypes ?? [], finding?.effectTypes), placeholder: "Choose one or more" },
    { type: InputTypes.TEXTAREA, name: "cause", label: "Cause", required: full, rows: 2 }, { type: InputTypes.TEXTAREA, name: "effect", label: "Effect", required: full, rows: 2 },
    { type: InputTypes.TEXTAREA, name: "criteria", label: "Criteria", required: full, rows: 2, description: "The rule or standard it is measured against." }, { type: InputTypes.TEXTAREA, name: "recommendation", label: "Recommendation", rows: 2 },
  ], [options, finding, record, full]);
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    const sent = { title: values.title, description: values.description, typeId: values.type?.value ?? "", siteIds: values.sites.map((site) => site.value), cause: values.cause || null, causeTypeIds: values.causeTypes.map((type) => type.value),
      effect: values.effect || null, effectTypeIds: values.effectTypes.map((type) => type.value), criteria: values.criteria || null, recommendation: values.recommendation || null, version, ...(record.on !== "report" ? { questionId: values.question?.value ?? null } : {}) };
    const result = finding ? await edit({ ...reportAudit, id: finding.id, domainEntitiesEhsSaveEhsFindingRequest: sent }) : await add({ ...reportAudit, domainEntitiesEhsCreateEhsFindingRequest: { ...sent, ...(record.on === "report" ? { reportId: record.id } : { inspectionId: record.id }) } });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(finding ? "Finding saved" : "Finding added");
    onClose();
  });
  return <FormDialog wide allowed={permission.allowed && Boolean(options)} title={finding ? "Edit finding" : "Add finding"} description={`A finding of ${record.number}. Every change is kept in the history.`} form={form} fields={fields} submitLabel={finding ? "Save finding" : "Add finding"} busy={busy} message={message} footnote={notice}
    onClose={close} onSubmit={(event) => { void submit(event); }} />;
}
