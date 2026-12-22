import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useWatch } from "react-hook-form";
import { Link } from "react-router";
import { ClipboardX, UserX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { PermissionRequirement } from "@/shared/auth/access";
import { AnswerSheet } from "@/shared/form-response/answer-sheet";
import { type AnswerValue } from "@/shared/form-response/answers";
import { assignedSections, formFields, type AnswerForm, type FormField } from "@/shared/form-response/form-model";
import { useAnswerForm, type StoredAnswers } from "@/shared/form-response/use-answer-form";
import { useResponseWriter, type ResponseContext } from "@/shared/form-response/use-response-writer";
import { useEquipmentOptions } from "@/shared/questions/use-equipment-options";
import { answerFingerprint, storedFingerprint } from "@/shared/form-response/answers";
import { draftStatus } from "@/shared/form-response/draft-status";
import { QuestionType } from "@/shared/questions/question-types";

export function TestEntryEmpty({ kind, details, onBack }: { kind: "not-assigned" | "no-form"; details: readonly { label: string; value: string | null }[]; onBack: () => void }) {
  const Icon = kind === "not-assigned" ? UserX : ClipboardX;
  return <div className="mx-auto max-w-lg space-y-3 rounded-lg border border-dashed bg-card p-8 text-center">
    <Icon aria-hidden="true" className="mx-auto size-6 text-muted-foreground" />
    <h2 className="font-semibold">{kind === "not-assigned" ? "No questions assigned to you" : "Test form not available"}</h2>
    <p className="text-sm text-muted-foreground">{kind === "not-assigned" ? "You have not been given any field of this test. Ask your supervisor or QA lead to assign you before completing this step."
      : "The test form for this step could not be found. Ask your supervisor or QA lead to check how the test is set up."}</p>
    <dl className="rounded-md border bg-muted/30 p-3 text-left text-xs">{details.map((detail) => <div key={detail.label}><dt className="inline font-medium">{detail.label}: </dt><dd className="inline">{detail.value || "Not available"}</dd></div>)}</dl>
    <Button type="button" variant="outline" onClick={onBack}>Back</Button>
  </div>;
}

/** Lets a page put answers into the worksheet. They are only shown: the analyst checks them and saves them. */
export interface TestEntryPrefill { values: Readonly<Record<string, AnswerValue | undefined>>; disabled: boolean; apply: (answers: readonly { fieldId: string; value: AnswerValue }[]) => void }

/**
 * An analyst saves each assigned answer as a draft before submitting the completed response.
 */
export function TestEntry({ form, mine, stored, context, audit, require, summary, onReload, onDone, progressTo, formulaActions, prefill }: {
  form: AnswerForm; mine: ReadonlySet<string>; stored: StoredAnswers; context: ResponseContext; audit: { module: string; subModule: string }; require: PermissionRequirement;
  summary: ReactNode; onReload: () => void; onDone: () => void;
  progressTo?: string;
  formulaActions?: (hasUnsavedWork: boolean, onRepaired: (fieldId: string, configurationHash: string) => void) => ReactNode;
  prefill?: (controls: TestEntryPrefill) => ReactNode;
}) {
  const loadEquipment = useEquipmentOptions();
  const sections = useMemo(() => assignedSections(form, mine), [form, mine]);
  const myFields = useMemo(() => sections.flatMap((section) => section.fields), [sections]);
  const everyField = useMemo(() => formFields(form), [form]);
  // Keep the configuration the analyst opened, even if another user's repair refreshes the cache.
  const [originalConfigurations, setOriginalConfigurations] = useState<ReadonlyMap<string, string>>(() => new Map(everyField
    .flatMap(field => field.formulaConfigurationHash ? [[field.id, field.formulaConfigurationHash] as const] : [])));
  const fieldForSave = (field: FormField) => ({ ...field, formulaConfigurationHash: originalConfigurations.get(field.id) ?? "" });
  const answers = useAnswerForm(myFields, stored);
  const writer = useResponseWriter({ formId: form.id, context, stored, audit, require, onChange: onReload });
  const [message, setMessage] = useState("");
  const current = useWatch({ control: answers.control }) as Record<string, AnswerValue | undefined>;
  const blocked = writer.submissionProblem(everyField, mine, current);
  const hasUnsavedWork = writer.busy || writer.saving.size > 0 || myFields.some(field => {
    const value = answerFingerprint(current[field.id], field.question.type);
    if (field.question.type === QuestionType.FileUpload && value === null) return false;
    return value !== (writer.acknowledged.get(field.id) ?? storedFingerprint(stored.get(field.id)?.value, field.question.type));
  });
  void answers.formState.errors;
  // The answer inputs are mounted again after a prefill, so formula worksheets start from the new readings.
  const [prefills, setPrefills] = useState(0);
  const [savingAll, setSavingAll] = useState(false);
  const latestWriter = useRef(writer);
  useEffect(() => { latestWriter.current = writer; });
  const unsaved = prefills > 0 ? myFields.filter((field) => draftStatus(field, current[field.id], true, stored, writer.acknowledged) === "unsaved") : [];
  const saveAll = async () => {
    setSavingAll(true);
    let failures = 0;
    // One at a time: the first save creates the response the others are added to.
    for (const field of unsaved) if (await latestWriter.current.saveOne(fieldForSave(field), answers.getValues(field.id) as AnswerValue | undefined)) failures += 1;
    setSavingAll(false);
    if (failures) toast.error(`${String(failures)} ${failures === 1 ? "answer was" : "answers were"} not saved. The reason is shown on each.`);
    else toast.success("Answers saved");
  };
  const submit = answers.handleSubmit(async (values) => {
    setMessage("");
    const problem = await writer.submit(everyField, mine, values as Record<string, AnswerValue | undefined>);
    if (problem) { setMessage(problem); return; }
    toast.success("Test results submitted");
    onDone();
  });
  return <div className="min-w-0 space-y-4">
    {summary}
    {progressTo ? <div className="flex justify-end">
      {hasUnsavedWork
        ? <Button type="button" size="sm" variant="outline" disabled title="Save your changes before opening test progress.">Test progress</Button>
        : <Button size="sm" variant="outline" asChild><Link to={progressTo}>Test progress</Link></Button>}
    </div> : null}
    {formulaActions?.(hasUnsavedWork, (fieldId, hash) => {
      setOriginalConfigurations(current => new Map(current).set(fieldId, hash));
    })}
    {prefill?.({ values: current, disabled: writer.busy || savingAll || writer.saving.size > 0, apply: (loaded) => {
      for (const { fieldId, value } of loaded) answers.setValue(fieldId, value, { shouldDirty: true });
      setPrefills((count) => count + 1);
    } })}
    <form noValidate className="space-y-4" onSubmit={(event) => void submit(event)}>
      <AnswerSheet key={prefills} form={answers} sections={sections} loadEquipment={loadEquipment} disabled={writer.busy || savingAll}
        drafts={{ acknowledged: (id) => writer.acknowledged.get(id) ?? null, attachments: (id) => stored.get(id)?.attachments ?? [], stored: (id) => stored.get(id)?.value ?? null, saving: writer.saving, failed: writer.failed, save: (field, value) => void writer.saveOne(fieldForSave(field), value) }} />
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {blocked ? <span className="min-w-0 flex-1 break-words text-sm text-muted-foreground">{blocked} All analysts' fields must be complete and saved.</span> : null}
        <Button type="button" variant="outline" onClick={onDone}>Back</Button>
        {unsaved.length || savingAll ? <Button type="button" variant="outline" disabled={savingAll || writer.busy || writer.saving.size > 0} onClick={() => void saveAll()}>{savingAll ? <><Spinner />Saving…</> : `Save all answers (${String(unsaved.length)})`}</Button> : null}
        <Button type="submit" disabled={savingAll || blocked !== null || writer.busy || writer.saving.size > 0 || !writer.canSubmit} title={writer.canSubmit ? undefined : "You do not have permission to submit test results."}>
          {writer.busy ? <><Spinner />Submitting…</> : "Submit results"}</Button>
      </div>
    </form>
  </div>;
}
