import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useFindingsQuery } from "../api/action-api";
import { useEhsOptions } from "../hooks/use-choices";
import { useIncidentCosts } from "../hooks/use-incident-costs";
import { useRecordingDetails } from "../hooks/use-recording-details";
import { useReport } from "../hooks/use-report";
import { isFormStep, stepAfter, stepBefore, stepOf, stepsOf, stepStates, type StepId } from "../lib/recording-steps";
import { ofReport } from "../lib/records";
import { costKeys, incident, inProgress, reported, reportKinds, type ReportKind } from "../lib/reports";
import { findingsSchema } from "../schemas/action-schema";
import type { EhsOptions, Report } from "../schemas/report-schema";
import { IncidentCostsPanel } from "./incident-costs";
import { RecordingForm } from "./recording-form";
import { RecordFindings } from "./record-findings";
import { RecordProblem } from "./record-problem";
import { ReportStatusBadge, ReportWarnings } from "./report-badges";
import { ReportFiles } from "./report-files";
import { ReportPeople } from "./report-people";
import { StepFrame } from "./step-frame";

function Who({ report }: { report: Report }) {
  return <>{report.kind === incident && report.somebodyHurt && report.involvedCount === 0 ? <p role="status" className="rounded-lg border p-3 text-sm">Somebody was hurt, but nobody involved is recorded yet. The injury figures count only people who are recorded.</p> : null}<ReportPeople report={report} /></>;
}

function Steps({ report, options }: { report: Report; options: EhsOptions }) {
  const [params, setParams] = useSearchParams();
  const { kind } = report, info = reportKinds[kind];
  const step = stepOf(kind, params.get("step")), back = stepBefore(kind, step.id), next = stepAfter(kind, step.id), page = `${info.root}/${report.id}`;
  const show = (id: StepId) => { setAsked(null); setParams({ step: id }, { replace: true }); };
  const details = useRecordingDetails(report, show);
  const [asked, setAsked] = useState<StepId | null>(null);
  const { has } = useAccess();
  const record = useMemo(() => ofReport(report), [report]);
  const found = useFindingsQuery(record), findings = useMemo(() => { const parsed = findingsSchema.safeParse(found.data); return parsed.success ? parsed.data.length : null; }, [found.data]);
  const costs = useIncidentCosts(report).costs;
  // Entries raise the version of the record, so the form is saved or put back before one is added.
  const go = (id: StepId) => { if (details.isDirty && !isFormStep(id)) setAsked(id); else show(id); };
  const saveAndGo = async (id: StepId | null) => { if (await details.store() && id) show(id); };
  const footer = <>
    {back ? <Button type="button" variant="outline" disabled={details.busy} onClick={() => go(back.id)}>Back</Button> : null}
    {details.isDirty ? <Button type="button" disabled={details.busy || !details.allowed} onClick={() => void saveAndGo(next?.id ?? null)}>{details.busy ? <><Spinner />Saving…</> : "Save and continue"}</Button>
      : next ? <Button type="button" onClick={() => show(next.id)}>Continue</Button> : null}
    <Button asChild variant={next ? "ghost" : "default"}><Link to={page}>{next ? "Finish later" : "Finish"}</Link></Button>
  </>;
  return <StepFrame steps={stepsOf(kind)} step={step} states={stepStates(report, findings, has(costKeys.view) ? costs?.costs.length ?? null : undefined)} onSelect={go} footer={footer}>
    {isFormStep(step.id) ? <>
      {details.allowed ? null : <p role="status" className="text-sm text-muted-foreground">You can read these details, but you may not change them.</p>}
      <fieldset disabled={details.busy || !details.allowed}><RecordingForm kind={kind} form={details.form} step={step.id} options={options} report={report} hurt={<p>When somebody was hurt it is an incident, not an observation. Put this back to No, then use "Make it an incident" on the page of {report.number}.</p>} /></fieldset>
      {step.id === "what" ? <>{report.reportedFor ? <p className="text-sm text-muted-foreground">Reported for {report.reportedFor}.</p> : null}<ReportFiles recordId={report.id} askInjury={kind === incident} files={report.files} open={details.allowed} /></> : null}
    </> : step.id === "who" ? <Who report={report} /> : step.id === "findings" ? <RecordFindings record={record} /> : <IncidentCostsPanel report={report} />}
    {asked ? <div role="alert" className="space-y-2 rounded-lg border p-3 text-sm"><p>You have changes that are not saved yet.</p><div className="flex flex-wrap gap-2">
      <Button type="button" size="sm" disabled={details.busy} onClick={() => void saveAndGo(asked)}>Save and go on</Button><Button type="button" size="sm" variant="destructive" disabled={details.busy} onClick={() => { details.discard(); show(asked); }}>Discard changes</Button>
      <Button type="button" size="sm" variant="outline" onClick={() => setAsked(null)}>Keep editing</Button></div></div> : null}
    {details.message ? <p role="alert" className="text-sm text-destructive">{details.message}</p> : null}
    <UnsavedChangesGuard when={details.isDirty} />
  </StepFrame>;
}

/** Completes an incident or observation in the same steps in which one is recorded. */
export function RecordingPage({ kind }: { kind: ReportKind }) {
  const info = reportKinds[kind];
  const { id = "" } = useParams();
  const { query, report } = useReport(kind, id);
  const { options, failed, retry } = useEhsOptions();
  const home = { to: info.root, label: info.title };
  if (query.isLoading) return <FormPageSkeleton label={`Loading the ${info.one}`} sections={[8]} />;
  if (!report) return <RecordProblem title={`This ${info.one} is unavailable`} message={query.error ? apiErrorMessage(query.error) : "The server returned a record this app could not read."} back={home} onRetry={() => void query.refetch()} />;
  if (report.status !== inProgress) return <RecordProblem title={`${report.number} cannot be changed now`} message={report.status === reported ? "Start on this report first. The person who reported it can still correct it until then." : "It waits to be closed, or it is closed or cancelled."}
    back={{ to: `${info.root}/${report.id}`, label: `Open the ${info.one}` }} onRetry={() => void query.refetch()} />;
  if (failed) return <RecordProblem title="The form could not be opened" message="The sites could not be read from the server." back={home} onRetry={retry} />;
  if (!options) return <FormPageSkeleton label="Loading the form" sections={[8]} />;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={report.title} crumbs={[home, { label: report.number, to: `${info.root}/${report.id}` }, { label: "Steps" }]} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium text-muted-foreground">{report.number}</span><ReportStatusBadge status={report.status} /><ReportWarnings {...report} /></div>
    <Steps key={report.id} report={report} options={options} />
  </article>;
}
