import { useCallback, useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Send } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorCode, apiErrorMessage } from "@/shared/errors/api-error-message";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { auditAudit, useSaveAuditAnswersMutation, useSubmitAuditMutation } from "../api/audit-api";
import { inspectionAudit, useSaveAnswersMutation, useSubmitInspectionMutation } from "../api/inspection-api";
import { answersOf, bySection, changedPlaces, followAudit, sentAnswer } from "../lib/answers";
import { ehsPermissions } from "../lib/ehs";
import { isFiled } from "../lib/inspections";
import { myWorkPath } from "../lib/reports";
import type { Audit } from "../schemas/audit-schema";
import { answersFormSchema, problemOf, type AnswersValues, type Inspection } from "../schemas/inspection-schema";
import { AnswerHeading } from "./answer-heading";
import { AnswerQuestion } from "./answer-question";
import { ReportFiles } from "./report-files";
import { SubmitAuditDialog } from "./submit-audit-dialog";

/**
 * The questions while they are answered. An inspection has one person who answers, so its answers are saved with its version. Several people answer an
 * audit (`audit` is then the same record), so there each answer goes with the version of its question, and what the others saved comes into the form.
 */
export function Answering({ inspection, audit = null }: { inspection: Inspection; audit?: Audit | null }) {
  const navigate = useNavigate();
  const form = useForm<AnswersValues>({ resolver: zodResolver(answersFormSchema), defaultValues: answersOf(inspection) });
  const permission = usePermissionAction(ehsPermissions.ownWork);
  const [save] = useSaveAnswersMutation(), [submit] = useSubmitInspectionMutation(), [saveAudit] = useSaveAuditAnswersMutation(), [submitAudit] = useSubmitAuditMutation();
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(""), [outdated, setOutdated] = useState(false), [tried, setTried] = useState(false), [confirming, setConfirming] = useState(false), [sent, setSent] = useState(false), [notes, setNotes] = useState(audit?.closingNotes ?? "");
  const { isDirty } = form.formState;
  const answers = useWatch({ control: form.control, name: "answers" });
  const { questions } = inspection, leads = audit?.isLead ?? true;
  // The form follows what the server holds until something is changed here; for an audit, question by question.
  const before = useRef(answersOf(inspection));
  const fill = useCallback((values: AnswersValues) => { form.reset(values); before.current = values; }, [form]);
  const follow = useCallback((theirs = false) => { if (audit) before.current = followAudit(form, before.current, audit, theirs); }, [audit, form]);
  useEffect(() => { if (audit) follow(); else if (!form.formState.isDirty) fill(answersOf(inspection)); }, [inspection, audit, form, fill, follow]);

  /** Only what was changed here is sent, so saving over a newer version touches nothing else. */
  const changed = (values: AnswersValues, over = false) => changedPlaces(questions, values, before.current).flatMap((place) => {
    const question = questions[place];
    return question ? [{ ...sentAnswer(question, values.answers[place]), version: over ? question.version : values.answers[place]?.version ?? 0 }] : [];
  });
  const plain = (answers: ReturnType<typeof changed>) => answers.map(({ questionId, answer, choices, comment }) => ({ questionId, answer, choices, comment }));
  const refused = (error: Parameters<typeof apiErrorCode>[0]) => { setOutdated(apiErrorCode(error) === (audit ? "Ehs.AnswerChanged" : "Ehs.Changed")); return apiErrorMessage(error); };
  const keep = (over = false) => form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? ""); setOutdated(false);
    if (denied) return;
    setBusy(true);
    const used = over ? inspection.version : values.version, answers = changed(values, over);
    const result = audit ? await saveAudit({ ...auditAudit, id: audit.id, domainEntitiesEhsSaveEhsAuditAnswersRequest: { answers } }) : await save({ ...inspectionAudit, id: inspection.id, domainEntitiesEhsSaveEhsAnswersRequest: { answers: plain(answers), version: used } });
    setBusy(false);
    if ("error" in result) { setMessage(refused(result.error)); return; }
    // The version of an audit is not raised here: others may have saved as well, and the lead submits only what this page has shown.
    const now = form.getValues();
    fill({ version: audit ? now.version : used + 1, answers: now.answers.map((answer, place) => { const mine = answers.find((item) => item.questionId === questions[place]?.id); return mine ? { ...answer, version: mine.version + 1 } : answer; }) });
    toast.success("Answers saved");
  }, () => setMessage("Some answers are too long or not complete. Look at the questions marked in red."))();
  const problems = questions.filter((question, place) => problemOf(question, sentAnswer(question, answers[place])) !== null).length;
  const answered = questions.filter((question, place) => { const one = sentAnswer(question, answers[place]); return isFiled(question.type) ? question.files.length > 0 : one.answer !== null || one.choices.length > 0; }).length;
  const ask = () => { setTried(true); setMessage(""); setOutdated(false); if (!problems) void form.trigger().then((good) => { if (good) setConfirming(true); }); };
  const handIn = async (closingNotes: string) => {
    const values = form.getValues(), answers = changed(values);
    const result = audit ? await submitAudit({ ...auditAudit, id: audit.id, domainEntitiesEhsSubmitEhsAuditRequest: { answers, closingNotes: closingNotes || null, version: values.version } })
      : await submit({ ...inspectionAudit, id: inspection.id, domainEntitiesEhsSaveEhsAnswersRequest: { answers: plain(answers), version: values.version } });
    // The way out of somebody else's change stands on the page, so the reason does too.
    if ("error" in result) { setMessage(refused(result.error)); return; }
    setSent(true); toast.success(`${inspection.number} submitted`); void navigate(myWorkPath);
  };
  return <article className="min-w-0 max-w-3xl space-y-4">
    <AnswerHeading inspection={inspection} audit={audit} />
    <fieldset disabled={busy || !permission.allowed} className="space-y-4">{bySection(questions).map((part) => <section key={part.questions[0]?.place ?? 0} className="ui-card border bg-card">
      {part.section ? <h2 className="mb-3 text-sm font-semibold">{part.section}</h2> : null}
      <ol className="divide-y">{part.questions.map(({ question, place }) => <AnswerQuestion key={question.id} form={form} inspectionId={inspection.id} question={question} place={place} tried={tried} />)}</ol></section>)}</fieldset>
    <ReportFiles owner="Inspection" recordId={inspection.id} askInjury={false} files={inspection.files} open title="Other files" />
    <div className="sticky bottom-0 space-y-2 border-t bg-background py-3">
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : tried && problems ? <p role="alert" className="text-sm text-destructive">{problems === 1 ? "One question still needs" : `${problems} questions still need`} your attention.</p> : null}
      {outdated ? <div className="flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" onClick={() => { if (audit) follow(true); else fill(answersOf(inspection)); setMessage(""); setOutdated(false); }}>Show the current answers</Button>
        <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void keep(true)}>Save mine over them</Button></div> : null}
      <div className="flex flex-wrap items-center gap-2">{questions.length ? <Button type="button" variant="outline" disabled={busy || !isDirty || !permission.allowed} onClick={() => void keep()}>{busy ? <><Spinner />Saving…</> : <><Save />Save answers</>}</Button> : null}
        {leads ? <Button type="button" disabled={busy || !permission.allowed} onClick={ask}><Send />Submit</Button> : null}
        <p className="text-sm text-muted-foreground">{questions.length ? `${answered} of ${questions.length} answered` : "This audit has no checklist. Add the documents and submit it with closing notes."}{leads ? "" : ` · ${inspection.inspector ?? "The lead auditor"} submits the audit`}</p></div>
    </div>
    {confirming && audit ? <SubmitAuditDialog number={audit.number} notes={notes} needed={questions.length === 0} onClose={() => setConfirming(false)} onSubmit={async (closingNotes) => { setNotes(closingNotes); await handIn(closingNotes); setConfirming(false); }} /> : null}
    {confirming && !audit ? <ConfirmActionDialog title={`Submit ${inspection.number}`} description="You cannot change the answers afterwards, unless the EHS team returns the inspection to you." confirmLabel="Submit" busyLabel="Submitting…" destructive={false} require={ehsPermissions.ownWork} onClose={() => setConfirming(false)}
      onConfirm={async () => { await handIn(""); return null; }} /> : null}
    <UnsavedChangesGuard when={isDirty && !sent} />
  </article>;
}
