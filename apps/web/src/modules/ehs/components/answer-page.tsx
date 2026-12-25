import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Send } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorCode, apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { inspectionAudit, useOwnInspectionQuery, useSaveAnswersMutation, useSubmitInspectionMutation } from "../api/inspection-api";
import { showDay } from "../lib/actions";
import { answersOf, bySection, sentAnswer } from "../lib/answers";
import { ehsPermissions } from "../lib/ehs";
import { isAnswering, isFiled } from "../lib/inspections";
import { myWorkPath } from "../lib/reports";
import { answersFormSchema, inspectionSchema, problemOf, type AnswersValues, type Inspection } from "../schemas/inspection-schema";
import { AnswerQuestion } from "./answer-question";
import { InspectionAnswers } from "./inspection-answers";
import { InspectionStatusBadge } from "./inspection-badges";
import { RecordProblem } from "./record-problem";
import { ReportFiles } from "./report-files";

const crumb = { label: "My EHS work", to: myWorkPath };

function Heading({ inspection }: { inspection: Inspection }) {
  return <>
    <PageHeader title={inspection.title} crumbs={[crumb, { label: inspection.number }]} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium text-muted-foreground">{inspection.number}</span><InspectionStatusBadge status={inspection.status} />{inspection.overdue ? <Badge variant="destructive">Overdue</Badge> : null}
      <span className="text-muted-foreground">{[inspection.checklistName, inspection.sites.map((site) => site.name).join(", "), `due ${showDay(inspection.dueDate)}`].filter(Boolean).join(" · ")}</span></div>
    {inspection.returnReason ? <div role="status" className="rounded-lg border p-3 text-sm"><p className="font-medium">This inspection was returned to you.</p><p className="whitespace-pre-wrap break-words">{inspection.returnReason}</p></div> : null}
    {inspection.notes ? <p className="whitespace-pre-wrap break-words text-sm">{inspection.notes}</p> : null}
  </>;
}

function Answering({ inspection }: { inspection: Inspection }) {
  const navigate = useNavigate();
  const form = useForm<AnswersValues>({ resolver: zodResolver(answersFormSchema), defaultValues: answersOf(inspection) });
  const permission = usePermissionAction(ehsPermissions.ownWork);
  const [save] = useSaveAnswersMutation(), [submit] = useSubmitInspectionMutation();
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(""), [outdated, setOutdated] = useState(false), [tried, setTried] = useState(false), [confirming, setConfirming] = useState(false), [sent, setSent] = useState(false);
  const { isDirty, defaultValues } = form.formState;
  const answers = useWatch({ control: form.control, name: "answers" });
  const { questions } = inspection;
  // The form follows what the server holds until the inspector changes something.
  useEffect(() => { if (!form.formState.isDirty) form.reset(answersOf(inspection)); }, [inspection, form]);

  /** Only what was changed here is sent, so saving over a newer version touches nothing else. */
  const changed = (values: AnswersValues) => questions.map((question, place) => ({ now: sentAnswer(question, values.answers[place]), was: sentAnswer(question, defaultValues?.answers?.[place] as AnswersValues["answers"][number] | undefined) }))
    .filter(({ now, was }) => JSON.stringify(now) !== JSON.stringify(was)).map(({ now }) => now);
  const refused = (error: Parameters<typeof apiErrorCode>[0]) => { setOutdated(apiErrorCode(error) === "Ehs.Changed"); return apiErrorMessage(error); };
  const keep = (version?: number) => form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? ""); setOutdated(false);
    if (denied) return;
    setBusy(true);
    const used = version ?? values.version;
    const result = await save({ ...inspectionAudit, id: inspection.id, domainEntitiesEhsSaveEhsAnswersRequest: { answers: changed(values), version: used } });
    setBusy(false);
    if ("error" in result) { setMessage(refused(result.error)); return; }
    form.reset({ ...values, version: used + 1 });
    toast.success("Answers saved");
  }, () => setMessage("Some answers are too long or not complete. Look at the questions marked in red."))();
  const problems = questions.filter((question, place) => problemOf(question, sentAnswer(question, answers[place])) !== null).length;
  const answered = questions.filter((question, place) => { const one = sentAnswer(question, answers[place]); return isFiled(question.type) ? question.files.length > 0 : one.answer !== null || one.choices.length > 0; }).length;
  const ask = () => { setTried(true); setMessage(""); setOutdated(false); if (!problems) void form.trigger().then((good) => { if (good) setConfirming(true); }); };
  return <article className="min-w-0 max-w-3xl space-y-4">
    <Heading inspection={inspection} />
    <fieldset disabled={busy || !permission.allowed} className="space-y-4">{bySection(questions).map((part) => <section key={part.questions[0]?.place ?? 0} className="ui-card border bg-card">
      {part.section ? <h2 className="mb-3 text-sm font-semibold">{part.section}</h2> : null}
      <ol className="divide-y">{part.questions.map(({ question, place }) => <AnswerQuestion key={question.id} form={form} inspectionId={inspection.id} question={question} place={place} tried={tried} />)}</ol></section>)}</fieldset>
    <ReportFiles owner="Inspection" recordId={inspection.id} askInjury={false} files={inspection.files} open title="Other files" />
    <div className="sticky bottom-0 space-y-2 border-t bg-background py-3">
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : tried && problems ? <p role="alert" className="text-sm text-destructive">{problems === 1 ? "One question still needs" : `${problems} questions still need`} your attention.</p> : null}
      {outdated ? <div className="flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" onClick={() => { form.reset(answersOf(inspection)); setMessage(""); setOutdated(false); }}>Show the current answers</Button>
        <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void keep(inspection.version)}>Save mine over them</Button></div> : null}
      <div className="flex flex-wrap items-center gap-2"><Button type="button" variant="outline" disabled={busy || !isDirty || !permission.allowed} onClick={() => void keep()}>{busy ? <><Spinner />Saving…</> : <><Save />Save answers</>}</Button>
        <Button type="button" disabled={busy || !permission.allowed} onClick={ask}><Send />Submit</Button><p className="text-sm text-muted-foreground">{answered} of {questions.length} answered</p></div>
    </div>
    {confirming ? <ConfirmActionDialog title={`Submit ${inspection.number}`} description="You cannot change the answers afterwards, unless the EHS team returns the inspection to you." confirmLabel="Submit" busyLabel="Submitting…" destructive={false} require={ehsPermissions.ownWork} onClose={() => setConfirming(false)}
      onConfirm={async () => {
        const values = form.getValues();
        const result = await submit({ ...inspectionAudit, id: inspection.id, domainEntitiesEhsSaveEhsAnswersRequest: { answers: changed(values), version: values.version } });
        // The way out of somebody else's change stands on the page, so the reason does too.
        if ("error" in result) { setMessage(refused(result.error)); return null; }
        setSent(true); toast.success(`${inspection.number} submitted`); void navigate(myWorkPath); return null;
      }} /> : null}
    <UnsavedChangesGuard when={isDirty && !sent} />
  </article>;
}

/** Where the inspector answers the questions; afterwards they can still read what they sent. */
export function AnswerPage() {
  const { id = "" } = useParams();
  const query = useOwnInspectionQuery({ ...inspectionAudit, id }, { skip: !id });
  const inspection = useMemo(() => { const parsed = inspectionSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading the inspection" groups={3} />;
  if (!inspection) return <RecordProblem title="This inspection is unavailable" message={query.error ? apiErrorMessage(query.error) : "The server returned an inspection this app could not read."} back={{ to: myWorkPath, label: "My EHS work" }} onRetry={() => void query.refetch()} />;
  if (isAnswering(inspection.status)) return <Answering key={inspection.id} inspection={inspection} />;
  return <article className="min-w-0 max-w-3xl space-y-4"><Heading inspection={inspection} /><InspectionAnswers questions={inspection.questions} /><ReportFiles owner="Inspection" recordId={inspection.id} askInjury={false} files={inspection.files} open={false} title="Other files" /></article>;
}
