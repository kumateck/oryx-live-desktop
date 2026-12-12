import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { dated, sentDay, sentMoment, writtenDay } from "@/shared/hr/hr-records";
import { candidatePermissions as keys, offerTypes, recruitmentApi, type Candidate } from "@/shared/hr/recruitment-api";

const upTo = (length: number) => z.string().max(length, `Keep this under ${length} characters`);
export const candidateFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the candidate's name").max(200, "Keep this under 200 characters"), email: upTo(100).refine((value) => !value.trim() || z.email().safeParse(value.trim()).success, "Enter a valid email address"),
  phoneNumber: upTo(40), source: upTo(200), summary: upTo(4000),
}).refine((values) => Boolean(values.email.trim() || values.phoneNumber.trim()), { path: ["email"], message: "Enter an email address or a phone number" });
type CandidateValues = z.infer<typeof candidateFormSchema>;
const candidateFields: WizardField<CandidateValues>[] = [
  { type: InputTypes.TEXT, name: "name", label: "Name", required: true }, { type: InputTypes.EMAIL, name: "email", label: "Email", description: "The joining form is sent here when they are hired." },
  { type: InputTypes.TEXT, name: "phoneNumber", label: "Phone number", inputMode: "tel" }, { type: InputTypes.TEXT, name: "source", label: "Where they came from", placeholder: "Advert, referral, agency" },
  { type: InputTypes.TEXTAREA, name: "summary", label: "Experience and qualifications", rows: 5, className: "md:col-span-2" },
];
export function CandidateDialog({ vacancyId, candidate, onClose }: { vacancyId: string; candidate: Candidate | null; onClose: () => void }) {
  const [create, creating] = recruitmentApi.useCreateCandidateMutation();
  const [update, updating] = recruitmentApi.useUpdateCandidateMutation();
  const permission = usePermissionAction(candidate ? keys.edit : keys.add);
  const form = useForm<CandidateValues>({ resolver: zodResolver(candidateFormSchema), defaultValues: {
    name: candidate?.name ?? "", email: candidate?.email ?? "", phoneNumber: candidate?.phoneNumber ?? "", source: candidate?.source ?? "", summary: candidate?.summary ?? "" } });
  const submit = useSave<CandidateValues>((values) => {
    const body = { name: values.name, email: values.email.trim() || null, phoneNumber: values.phoneNumber.trim() || null, source: values.source.trim() || null, summary: values.summary.trim() || null };
    return candidate ? update({ id: candidate.id, body }) : create({ vacancyId, body });
  }, candidate ? "Candidate updated" : "Candidate added", onClose, permission.check);
  return <SettingsFormDialog title={candidate ? "Edit candidate" : "Add a candidate"} description="Keep only what you need to decide. Their details can be erased afterwards." form={form} fields={candidateFields} saving={creating.isLoading || updating.isLoading}
    message={submit.message} submitLabel={candidate ? "Save candidate" : "Add candidate"} onClose={onClose} onSubmit={submit.submit} />;
}

const meetingSchema = z.object({ date: dated("Choose the day"), time: z.string().nullable().refine((value): boolean => Boolean(value), "Choose the time"), place: upTo(200) })
  .refine((values) => { const at = sentMoment(values.date, values.time); return !at || new Date(at) > new Date(); }, { path: ["time"], message: "Choose a time that is still to come" });
type MeetingValues = z.infer<typeof meetingSchema>;
export function InterviewDialog({ candidate, onClose }: { candidate: Candidate; onClose: () => void }) {
  const [plan, planning] = recruitmentApi.usePlanInterviewMutation();
  const permission = usePermissionAction(keys.interview);
  const form = useForm<MeetingValues>({ resolver: zodResolver(meetingSchema), defaultValues: { date: null, time: null, place: candidate.interviewPlace ?? "" } });
  const fields: WizardField<MeetingValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "Day", required: true, minDate: new Date() }, { type: InputTypes.CLOCK, name: "time", label: "Time", required: true },
    { type: InputTypes.TEXT, name: "place", label: "Place", className: "md:col-span-2" },
  ];
  const submit = useSave<MeetingValues>(async (values) => {
    const interviewAt = sentMoment(values.date, values.time);
    return interviewAt ? plan({ id: candidate.id, interviewAt, place: values.place.trim() || null }) : {};
  }, "Interview planned", onClose, permission.check);
  return <SettingsFormDialog title={`Plan an interview with ${candidate.name}`} description="Oryx does not write to the candidate. Tell them yourself." form={form} fields={fields} saving={planning.isLoading} message={submit.message} submitLabel="Plan interview" onClose={onClose} onSubmit={submit.submit} />;
}

const scores = ["1, not suitable", "2, weak", "3, could do the job", "4, good", "5, very good"].map((label, index) => ({ value: String(index + 1), label }));
const noteSchema = z.object({ score: z.string().nullable().refine((value): boolean => Boolean(value), "Give a score"), text: z.string().trim().min(1, "Write what you found").max(4000, "Keep this under 4000 characters") });
type NoteValues = z.infer<typeof noteSchema>;
export function InterviewNoteDialog({ candidate, onClose }: { candidate: Candidate; onClose: () => void }) {
  const [add, adding] = recruitmentApi.useAddInterviewNoteMutation();
  const permission = usePermissionAction(keys.interview);
  const form = useForm<NoteValues>({ resolver: zodResolver(noteSchema), defaultValues: { score: null, text: "" } });
  const fields: WizardField<NoteValues>[] = [
    { type: InputTypes.RADIO, name: "score", label: "Score", required: true, className: "md:col-span-2", options: scores },
    { type: InputTypes.TEXTAREA, name: "text", label: "What you found", required: true, rows: 5, className: "md:col-span-2" },
  ];
  const submit = useSave<NoteValues>((values) => add({ id: candidate.id, score: Number(values.score), text: values.text }), "Interview result added", onClose, permission.check);
  return <SettingsFormDialog title={`Interview result for ${candidate.name}`} description="Your name is recorded with it. It cannot be changed afterwards." form={form} fields={fields} saving={adding.isLoading} message={submit.message} submitLabel="Add result" onClose={onClose} onSubmit={submit.submit} />;
}

const pay = "Enter the monthly salary, with at most two decimals";
export const offerSchema = z.object({
  type: z.string().nullable().refine((value): boolean => Boolean(value), "Choose the type of employment"), startDate: dated("Choose the first day"),
  salary: z.number({ error: pay }).positive(pay).max(100_000_000, pay).refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-4, pay), note: upTo(2000),
});
type OfferValues = z.infer<typeof offerSchema>;
export function OfferDialog({ candidate, onClose }: { candidate: Candidate; onClose: () => void }) {
  const [make, making] = recruitmentApi.useMakeOfferMutation();
  const permission = usePermissionAction(keys.offer);
  const { offer } = candidate;
  const form = useForm<OfferValues>({ resolver: zodResolver(offerSchema), defaultValues: { type: offer ? String(offer.type) : null, salary: offer?.salary ?? Number.NaN, startDate: writtenDay(offer?.startDate), note: offer?.note ?? "" } });
  const fields: WizardField<OfferValues>[] = [
    { type: InputTypes.RADIO, name: "type", label: "Type of employment", required: true, className: "md:col-span-2", options: offerTypes.map((label, value) => ({ value: String(value), label })) },
    { type: InputTypes.NUMBER, name: "salary", label: "Monthly salary", required: true, min: 0, step: 0.01 }, { type: InputTypes.DATE, name: "startDate", label: "First day", required: true, minDate: new Date() },
    { type: InputTypes.TEXTAREA, name: "note", label: "Other terms", rows: 3, className: "md:col-span-2" },
  ];
  const submit = useSave<OfferValues>(async (values) => values.startDate ? make({ id: candidate.id, type: Number(values.type), salary: values.salary, startDate: sentDay(values.startDate), note: values.note.trim() || null }) : {}, "Offer recorded", onClose, permission.check);
  return <SettingsFormDialog title={offer ? "Change the offer" : `Offer ${candidate.name} the job`} description="Records what you offer. Oryx does not send the offer letter. Only people who make offers or hire see these terms." form={form} fields={fields} saving={making.isLoading}
    message={submit.message} submitLabel="Record offer" onClose={onClose} onSubmit={submit.submit} />;
}
