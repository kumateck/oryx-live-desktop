import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { dated, sentDay, sentDayOrNull, sentMoment } from "@/shared/hr/hr-records";
import { AppealOutcome, appealOutcomes, CaseKind, CaseOutcome, caseOutcomes, countsUntil, staffCasePermissions as keys, staffCasesApi, type StaffCase } from "@/shared/hr/staff-cases-api";

interface StepProps { item: StaffCase; onClose: () => void }
const written = (ask: string) => z.string().trim().min(1, ask).max(4000, "Keep this under 4000 characters");

const textSchema = z.object({ text: written("Write something first") });
type TextValues = z.infer<typeof textSchema>;
/** A note or an appeal: one text, recorded with the person's name and the time. */
export function CaseTextDialog({ item, step, onClose }: StepProps & { step: "note" | "appeal" }) {
  const [add, adding] = staffCasesApi.useAddStaffCaseNoteMutation();
  const [appeal, appealing] = staffCasesApi.useAppealStaffCaseMutation();
  const permission = usePermissionAction(keys.edit);
  const form = useForm<TextValues>({ resolver: zodResolver(textSchema), defaultValues: { text: "" } });
  const note = step === "note";
  const fields: WizardField<TextValues>[] = [{ type: InputTypes.TEXTAREA, name: "text", label: note ? "Note" : "Why the decision is appealed", required: true, rows: 6, className: "md:col-span-2" }];
  const submit = useSave<TextValues>(({ text }) => note ? add({ id: item.id, text }) : appeal({ id: item.id, reason: text }), note ? "Note added" : "Appeal recorded", onClose, permission.check);
  return <SettingsFormDialog title={note ? "Add a note" : "Record an appeal"} description={note ? "Evidence, a statement or what was said. A note cannot be changed once added." : "Someone other than the person who decided must answer it."} form={form} fields={fields}
    saving={adding.isLoading || appealing.isLoading} message={submit.message} submitLabel={note ? "Add note" : "Record appeal"} onClose={onClose} onSubmit={submit.submit} />;
}

const hearingSchema = z.object({ date: dated("Choose the day"), time: z.string().nullable().refine((value): boolean => Boolean(value), "Choose the time"), place: z.string().max(200, "Keep the place under 200 characters") })
  .refine((values) => { const at = sentMoment(values.date, values.time); return !at || new Date(at) > new Date(); }, { path: ["time"], message: "Choose a time that is still to come" });
type HearingValues = z.infer<typeof hearingSchema>;
export function HearingDialog({ item, onClose }: StepProps) {
  const [plan, planning] = staffCasesApi.usePlanHearingMutation();
  const permission = usePermissionAction(keys.edit);
  const form = useForm<HearingValues>({ resolver: zodResolver(hearingSchema), defaultValues: { date: null, time: null, place: item.hearingPlace ?? "" } });
  const fields: WizardField<HearingValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "Day", required: true, minDate: new Date() }, { type: InputTypes.CLOCK, name: "time", label: "Time", required: true }, { type: InputTypes.TEXT, name: "place", label: "Place", className: "md:col-span-2" },
  ];
  const submit = useSave<HearingValues>(async (values) => {
    const hearingAt = sentMoment(values.date, values.time);
    return hearingAt ? plan({ id: item.id, hearingAt, place: values.place.trim() || null }) : {};
  }, "Hearing planned", onClose, permission.check);
  return <SettingsFormDialog title="Plan the hearing" description={`Oryx does not tell ${item.employeeName}. Invite them yourself and allow them someone to accompany them.`} form={form} fields={fields} saving={planning.isLoading} message={submit.message} submitLabel="Plan hearing" onClose={onClose} onSubmit={submit.submit} />;
}

const outcomesFor = (kind: CaseKind) => caseOutcomes.map((label, value) => ({ value, label })).filter((option) => (option.value >= CaseOutcome.GrievanceUpheld) === (kind === CaseKind.Grievance));
const outcomeOf = (value: string | null) => value === null ? null : Number(value);
export const decisionSchema = z.object({ outcome: z.string().nullable().refine((value): boolean => Boolean(value), "Choose the outcome"), reason: written("Write the reason for the decision"), from: z.date().nullable(), until: z.date().nullable() })
  .superRefine((values, context) => {
    const outcome = outcomeOf(values.outcome);
    if (outcome === null || !countsUntil(outcome)) return;
    if (!values.until) context.addIssue({ code: "custom", path: ["until"], message: "Choose the last day this counts" });
    if (outcome !== CaseOutcome.Suspension) return;
    if (!values.from) context.addIssue({ code: "custom", path: ["from"], message: "Choose the first day of the suspension" });
    else if (values.until && values.until < values.from) context.addIssue({ code: "custom", path: ["until"], message: "This must be on or after the first day" });
  });
type DecisionValues = z.infer<typeof decisionSchema>;
export function DecisionDialog({ item, onClose }: StepProps) {
  const [decide, deciding] = staffCasesApi.useDecideStaffCaseMutation();
  const permission = usePermissionAction(keys.decide);
  const form = useForm<DecisionValues>({ resolver: zodResolver(decisionSchema), defaultValues: { outcome: null, reason: "", from: null, until: null } });
  const outcome = outcomeOf(useWatch({ control: form.control, name: "outcome" }));
  const suspension = outcome === CaseOutcome.Suspension, counts = outcome !== null && countsUntil(outcome);
  const fields: WizardField<DecisionValues>[] = [
    { type: InputTypes.RADIO, name: "outcome", label: "Outcome", required: true, className: "md:col-span-2", options: outcomesFor(item.kind).map(({ value, label }) => ({ value: String(value), label })),
      ...(outcome === CaseOutcome.Dismissal ? { description: "This records the decision only. Record them as a leaver to end their employment." } : {}) },
    ...(suspension ? [{ type: InputTypes.DATE, name: "from", label: "First day of suspension", required: true } satisfies WizardField<DecisionValues>] : []),
    ...(counts ? [{ type: InputTypes.DATE, name: "until", label: suspension ? "Last day of suspension" : "Last day the warning counts", required: true, minDate: new Date() } satisfies WizardField<DecisionValues>] : []),
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, rows: 5, className: "md:col-span-2" },
  ];
  const submit = useSave<DecisionValues>(async (values) => {
    const decision = outcomeOf(values.outcome);
    if (decision === null) return {};
    return decide({ id: item.id, outcome: decision, reason: values.reason, from: decision === CaseOutcome.Suspension ? sentDayOrNull(values.from) : null, until: countsUntil(decision) && values.until ? sentDay(values.until) : null });
  }, "Decision recorded", onClose, permission.check);
  return <SettingsFormDialog title="Record the decision" description="Your name and the time are recorded. It can be appealed, but not edited." form={form} fields={fields} saving={deciding.isLoading} message={submit.message} submitLabel="Record decision" onClose={onClose} onSubmit={submit.submit} />;
}

const answerSchema = z.object({ outcome: z.string().nullable().refine((value): boolean => Boolean(value), "Choose whether the decision stands"), answer: written("Write the answer to the appeal") });
type AnswerValues = z.infer<typeof answerSchema>;
export function AppealAnswerDialog({ item, onClose }: StepProps) {
  const [decide, deciding] = staffCasesApi.useDecideAppealMutation();
  const permission = usePermissionAction(keys.decide);
  const form = useForm<AnswerValues>({ resolver: zodResolver(answerSchema), defaultValues: { outcome: null, answer: "" } });
  const fields: WizardField<AnswerValues>[] = [
    { type: InputTypes.RADIO, name: "outcome", label: "Result of the appeal", required: true, className: "md:col-span-2", options: appealOutcomes.map((label, value) => ({ value: String(value), label })) },
    { type: InputTypes.TEXTAREA, name: "answer", label: "Answer", required: true, rows: 5, className: "md:col-span-2" },
  ];
  const submit = useSave<AnswerValues>((values) => decide({ id: item.id, outcome: values.outcome === String(AppealOutcome.DecisionWithdrawn) ? AppealOutcome.DecisionWithdrawn : AppealOutcome.DecisionStands, answer: values.answer }), "Appeal answered", onClose, permission.check);
  return <SettingsFormDialog title="Answer the appeal" description="This closes the case. A withdrawn decision no longer counts against the person." form={form} fields={fields} saving={deciding.isLoading} message={submit.message} submitLabel="Answer appeal" onClose={onClose} onSubmit={submit.submit} />;
}
