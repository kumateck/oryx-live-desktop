import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard } from "@/shared/forms/form-wizard";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { reportAudit, useReportChanges } from "../api/report-api";
import { useEhsOptions } from "../hooks/use-choices";
import { useFilesAfter } from "../hooks/use-files-after";
import { emptyRecording, filesField, sentRecording } from "../lib/recording-fields";
import { fieldsOfStep, firstSteps, stepOf, stepsOf, stepWithError, type StepId, type StepState } from "../lib/recording-steps";
import { canRecord, incident, reportKinds, stepsPath, type ReportKind } from "../lib/reports";
import { recordingSchema, type RecordingValues } from "../schemas/recording-schema";
import { RecordingForm } from "./recording-form";
import { RecordProblem } from "./record-problem";
import { StepFrame } from "./step-frame";

type FirstStep = (typeof firstSteps)[number];

/** The EHS team records an incident or observation itself. What, when and where come first and make the record; the other steps go on from there. */
export function NewRecordPage({ kind: opened }: { kind: ReportKind }) {
  // An observation can turn out to be an incident. What was typed is kept.
  const [kind, setKind] = useState<ReportKind>(opened);
  const info = reportKinds[kind], schema = useMemo(() => recordingSchema(kind), [kind]);
  const { allows } = useAccess();
  const navigate = useNavigate();
  const { options, failed, retry } = useEhsOptions();
  const { record } = useReportChanges(kind);
  const permission = usePermissionAction(canRecord(info));
  const { saved, send } = useFilesAfter("Report");
  const form = useForm<RecordingValues>({ resolver: zodResolver(schema), defaultValues: emptyRecording });
  const files = useWatch({ control: form.control, name: "files" });
  const [step, setStep] = useState<FirstStep>("what"), [checked, setChecked] = useState<readonly FirstStep[]>([]);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { isDirty } = form.formState;
  const [refused, setRefused] = useState(false), [finished, setFinished] = useState<string | null>(null);
  // Left only after the page has been drawn as saved. Until then it would still hold on to its unsaved changes.
  useEffect(() => { if (finished) void navigate(`${stepsPath(info, finished)}?step=who`, { replace: true }); }, [finished, info, navigate]);
  /** Sends the files to the record that exists now. Those that were refused stay in the form, so only they are sent again. */
  const sendFiles = async (id: string, values: Pick<RecordingValues, "files" | "somebodyHurt" | "filesShowInjury">) => {
    const { left, problem } = await send(id, values.files, values.somebodyHurt === "yes" && values.filesShowInjury);
    if (!left.length) { setFinished(id); return; }
    setRefused(true);
    form.setValue("files", left);
    setMessage(problem);
  };
  const save = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || saved) return;
    setBusy(true);
    try {
      const result = await record({ ...reportAudit, domainEntitiesEhsRecordEhsReportRequest: { ...sentRecording(kind, values), version: 0,
        reportedForId: values.forSomebodyElse ? values.reportedFor?.value ?? null : null, reportedForName: values.forSomebodyElse && !values.reportedFor ? values.reportedForName : null } });
      if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
      toast.success(kind === incident ? "Incident recorded" : "Observation recorded");
      await sendFiles(String(result.data), values);
    } finally { setBusy(false); }
  }, (errors) => { const wrong = firstSteps.find((id) => id === stepWithError(errors)); if (wrong) setStep(wrong); });
  const again = async () => { if (!saved) return; setMessage(""); setBusy(true); try { await sendFiles(saved, form.getValues()); } finally { setBusy(false); } };
  const place = firstSteps.indexOf(step), before = firstSteps[place - 1], after = firstSteps[place + 1];
  const turn = () => { setKind(incident); setChecked([]); form.setValue("types", []); form.clearErrors(); };
  const next = async () => {
    if (!await form.trigger(fieldsOfStep[step], { shouldFocus: true })) return;
    setChecked((done) => [...done, step]);
    if (after) setStep(after);
  };

  if (failed) return <RecordProblem title="The form could not be opened" message="The sites could not be read from the server." back={{ to: info.root, label: info.title }} onRetry={retry} />;
  if (!options) return <FormPageSkeleton label="Loading the form" sections={[8]} />;
  const header = <PageHeader title={`Record ${info.an}`} crumbs={[{ label: info.title, to: info.root }, { label: `Record ${info.an}` }]} />;
  if (saved && refused) return <section className="space-y-4">{header}
    <div className="ui-card max-w-3xl space-y-3 border bg-card"><h2 className="text-base font-semibold">The {info.one} is recorded, but not every file was taken</h2>
      <p className="text-sm text-muted-foreground">Try these files again, choose others, or go on without them. The {info.one} itself is safe and is not made twice.</p>
      <fieldset disabled={busy}><FormWizard form={form} fields={[filesField]} className="md:grid-cols-2" /></fieldset>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <div className="flex flex-wrap gap-2"><Button type="button" disabled={busy || !files.length} onClick={() => void again()}>{busy ? <><Spinner />Sending…</> : "Send these files again"}</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={() => setFinished(saved)}>Go on without them</Button></div></div></section>;
  const states = Object.fromEntries(stepsOf(kind).map(({ id }): [StepId, StepState] => { const first = firstSteps.find((item) => item === id); return [id, !first ? "later" : checked.includes(first) ? "done" : "empty"]; })) as Record<StepId, StepState>;
  return <section className="space-y-4">{header}
    <form noValidate onSubmit={(event) => { event.preventDefault(); void (after ? next() : save()); }}>
      <StepFrame steps={stepsOf(kind)} step={stepOf(kind, step)} states={states} onSelect={(id) => { const chosen = firstSteps.find((item) => item === id); if (chosen) setStep(chosen); }} footer={<>
        {before ? <Button key="back" type="button" variant="outline" disabled={busy} onClick={() => setStep(before)}>Back</Button> : null}
        <Button key="next" type="submit" disabled={busy || !permission.allowed}>{busy ? <><Spinner />Saving…</> : after ? "Continue" : "Save and continue"}</Button>
        <Button key="cancel" type="button" variant="ghost" disabled={busy} onClick={() => void navigate(info.root)}>Cancel</Button>
        <p className="text-sm text-muted-foreground">{after ? "Nothing is saved until the third step." : `This makes the ${info.one} and gives it its number.`}</p></>}>
        <fieldset disabled={busy}><RecordingForm kind={kind} form={form} step={step} options={options} report={null} hurt={<><p className="min-w-0 flex-1">When somebody was hurt it is an incident, not an observation. What you typed is kept, only the types are chosen again.</p>
          {allows(canRecord(reportKinds[incident])) ? <Button type="button" size="sm" onClick={turn}>Record it as an incident</Button> : <p>Ask somebody who may record incidents.</p>}</>} /></fieldset>
        {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      </StepFrame>
    </form>
    <UnsavedChangesGuard when={isDirty && !saved} />
  </section>;
}
