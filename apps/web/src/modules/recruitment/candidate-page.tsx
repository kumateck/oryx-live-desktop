import { useMemo, useState } from "react";
import { Calendar, Check, FileText, ListChecks, LogOut, Pencil, Settings2, Trash2, UserCheck, X } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { ConfirmActionDialog, DropdownButton, ReasonDialog, type ActionEntry } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { send } from "@/shared/hr/hr-records";
import { RecordProblem, RecordText } from "@/shared/hr/record-problem";
import { candidatePermissions as keys, candidateSchema, CandidateStage, candidateStages, isOver, offerTypes, recruitmentApi, VacancyStatus, type Candidate } from "@/shared/hr/recruitment-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { formatMoney } from "@/shared/procurement/price";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { CandidateDialog, InterviewDialog, InterviewNoteDialog, OfferDialog } from "./candidate-dialogs";
import { recruitmentRoot } from "./vacancies-page";
import { recruitmentList } from "./vacancy-page";

type Step = "edit" | "shortlist" | "interview" | "note" | "offer" | "accept" | "hire" | "reject" | "withdraw" | "erase";
/** What can be done next with this person. The server checks the same. */
export function candidateSteps({ stage, vacancyStatus }: Pick<Candidate, "stage" | "vacancyStatus">): Step[] {
  const open = vacancyStatus === VacancyStatus.Open, before = open && stage < CandidateStage.Offered;
  const steps: Step[] = [];
  if (open && stage === CandidateStage.Applied) steps.push("shortlist");
  if (before) steps.push("interview");
  if (open && stage === CandidateStage.Interview) steps.push("note");
  if (open && [CandidateStage.Shortlisted, CandidateStage.Interview, CandidateStage.Offered].includes(stage)) steps.push("offer");
  if (open && stage === CandidateStage.Offered) steps.push("accept");
  if ((open && stage === CandidateStage.OfferAccepted) || stage === CandidateStage.Hired) steps.push("hire");
  return isOver(stage) ? [...steps, "erase"] : [...steps, "edit", "reject", "withdraw"];
}

function CandidateView({ candidate }: { candidate: Candidate }) {
  const navigate = useNavigate();
  const [shortlist] = recruitmentApi.useShortlistCandidateMutation();
  const [accept] = recruitmentApi.useAcceptOfferMutation();
  const [hire] = recruitmentApi.useHireCandidateMutation();
  const [end] = recruitmentApi.useCloseCandidateMutation();
  const [erase] = recruitmentApi.useEraseCandidateMutation();
  const editing = usePermissionAction(keys.edit), offering = usePermissionAction(keys.offer), hiring = usePermissionAction(keys.hire), erasing = usePermissionAction(keys.erase);
  const [dialog, setDialog] = useState<Step | null>(null);
  const { offer, name } = candidate, hired = candidate.stage === CandidateStage.Hired, close = () => setDialog(null);
  const vacancyPath = `${recruitmentRoot}/${encodeURIComponent(candidate.vacancyId)}`;
  const menu: Record<Step, ActionEntry> = {
    shortlist: { id: "shortlist", label: "Shortlist", icon: ListChecks, require: keys.edit, onSelect: () => setDialog("shortlist") },
    interview: { id: "interview", label: candidate.interviewAt ? "Change interview" : "Plan interview", icon: Calendar, require: keys.interview, onSelect: () => setDialog("interview") },
    note: { id: "note", label: "Add interview result", icon: FileText, require: keys.interview, onSelect: () => setDialog("note") },
    offer: { id: "offer", label: candidate.stage === CandidateStage.Offered ? "Change offer" : "Make offer", icon: FileText, require: keys.offer, onSelect: () => setDialog("offer") },
    accept: { id: "accept", label: "Offer accepted", icon: Check, require: keys.offer, onSelect: () => setDialog("accept") },
    hire: { id: "hire", label: hired ? "Send joining form again" : "Hire", icon: UserCheck, require: keys.hire, onSelect: () => setDialog("hire") },
    edit: { id: "edit", label: "Edit", icon: Pencil, require: keys.edit, onSelect: () => setDialog("edit") },
    reject: { id: "reject", label: "Turn down", icon: X, require: keys.edit, destructive: true, separated: true, onSelect: () => setDialog("reject") },
    withdraw: { id: "withdraw", label: "They withdrew", icon: LogOut, require: keys.edit, onSelect: () => setDialog("withdraw") },
    erase: { id: "erase", label: "Erase details", icon: Trash2, require: keys.erase, destructive: true, separated: true, onSelect: () => setDialog("erase") },
  };
  return <section className="page-fill">
    <PageHeader title={name} crumbs={[recruitmentList, { label: candidate.vacancyName, to: vacancyPath }, { label: name }]} actions={<DropdownButton label="Candidate actions" icon={Settings2} items={candidateSteps(candidate).map((step) => menu[step])} />} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={isOver(candidate.stage) ? "outline" : "secondary"}>{candidateStages[candidate.stage]}</Badge>{candidate.closeReason ? <p className="break-words text-muted-foreground">{candidate.closeReason}</p> : null}
      {candidate.invitedAt ? <p className="text-muted-foreground">Joining form sent {formatDateTime(candidate.invitedAt)}</p> : null}</div>
    <KeyFacts><KeyFact label="Email" value={candidate.email ?? "Not recorded"} /><KeyFact label="Phone" value={candidate.phoneNumber ?? "Not recorded"} /><KeyFact label="Came from" value={candidate.source ?? "Not recorded"} />
      <KeyFact label="Interview" value={formatDateTime(candidate.interviewAt) ?? "Not planned"} note={candidate.interviewPlace} /><KeyFact label="Average score" value={candidate.score === null ? "None" : `${Math.round(candidate.score * 10) / 10} of 5`} /></KeyFacts>
    <RecordText title="Experience and qualifications" text={candidate.summary} />
    {offer ? <section className="min-w-0 space-y-2"><h2 className="text-sm font-semibold">Offer</h2><KeyFacts><KeyFact label="Employment" value={offerTypes[offer.type] ?? "Unknown"} /><KeyFact label="Monthly salary" value={formatMoney(offer.salary)} />
      <KeyFact label="First day" value={formatDate(offer.startDate) ?? ""} /><KeyFact label="Offered" value={formatDate(offer.offeredAt) ?? ""} /></KeyFacts>{offer.note ? <RecordText title="Other terms" text={offer.note} /> : null}</section> : null}
    <section className="min-w-0 space-y-2"><h2 className="text-sm font-semibold">Interview results</h2>
      {candidate.notes.length ? <ul className="space-y-2">{candidate.notes.map((note) => <li key={note.id} className="ui-card border bg-card text-sm"><p className="font-medium">{note.score} of 5</p><p className="whitespace-pre-wrap break-words">{note.text}</p>
        <p className="text-muted-foreground">{[note.by, formatDateTime(note.createdAt)].filter(Boolean).join(", ")}</p></li>)}</ul> : <p className="text-sm text-muted-foreground">No interview results yet.</p>}</section>
    {dialog === "edit" ? <CandidateDialog vacancyId={candidate.vacancyId} candidate={candidate} onClose={close} /> : null}
    {dialog === "interview" ? <InterviewDialog candidate={candidate} onClose={close} /> : null}
    {dialog === "note" ? <InterviewNoteDialog candidate={candidate} onClose={close} /> : null}
    {dialog === "offer" ? <OfferDialog candidate={candidate} onClose={close} /> : null}
    {dialog === "shortlist" ? <ConfirmActionDialog require={keys.edit} destructive={false} title={`Shortlist ${name}?`} description="They move on to be interviewed." confirmLabel="Shortlist" busyLabel="Saving…" onClose={close} onConfirm={() => send(editing.check, () => shortlist(candidate.id), "Candidate shortlisted")} /> : null}
    {dialog === "accept" ? <ConfirmActionDialog require={keys.offer} destructive={false} title={`${name} accepted the offer?`} description="They can then be hired. The offer can no longer be changed." confirmLabel="Offer accepted" busyLabel="Saving…" onClose={close} onConfirm={() => send(offering.check, () => accept(candidate.id), "Offer accepted")} /> : null}
    {dialog === "hire" ? <ConfirmActionDialog require={keys.hire} destructive={false} title={hired ? `Send ${name} the joining form again?` : `Hire ${name}?`} confirmLabel={hired ? "Send again" : "Hire"} busyLabel="Sending…" onClose={close}
      description={hired ? `A new link goes to ${candidate.email ?? "their email"}. The earlier link stops working.` : `An email with the joining form goes to ${candidate.email ?? "their email"}. They appear under onboarding once they fill it in.`}
      onConfirm={() => send(hiring.check, () => hire(candidate.id), "Joining form sent")} /> : null}
    {dialog === "reject" || dialog === "withdraw" ? <ReasonDialog require={keys.edit} title={dialog === "reject" ? `Turn down ${name}?` : `${name} withdrew?`} description="The reason stays on record. Oryx does not write to the candidate." label="Reason" confirmLabel={dialog === "reject" ? "Turn down" : "Record withdrawal"} busyLabel="Saving…" onClose={close}
      onConfirm={(reason) => send(editing.check, () => end({ id: candidate.id, withdrew: dialog === "withdraw", reason }), dialog === "reject" ? "Candidate turned down" : "Withdrawal recorded")} /> : null}
    {dialog === "erase" ? <ConfirmActionDialog require={keys.erase} title={`Erase the details of ${name}?`} description="Their name, contact details, notes and offer are removed for good. This cannot be undone." confirmLabel="Erase details" busyLabel="Erasing…" onClose={close}
      onConfirm={async () => { const failure = await send(erasing.check, () => erase(candidate.id), "Details erased"); if (!failure) void navigate(vacancyPath); return failure; }} /> : null}
  </section>;
}

export function CandidatePage() {
  const { id } = useParams();
  const query = recruitmentApi.useCandidateQuery(id ?? "", { skip: !id });
  const parsed = useMemo(() => query.currentData ? candidateSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading candidate" groups={2} />;
  if (parsed?.success) return <CandidateView candidate={parsed.data} />;
  return <RecordProblem title="Candidate" list={recruitmentList} message={!id ? "The candidate is missing from the address." : query.error ? apiErrorMessage(query.error) : "The server returned a candidate the app could not read."} onRetry={id ? () => { void query.refetch(); } : undefined} />;
}
