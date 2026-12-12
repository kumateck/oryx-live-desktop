import { useMemo, useState } from "react";
import { Calendar, FileText, Gavel, Lock, Pencil, Scale, Settings2 } from "lucide-react";
import { useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { ConfirmActionDialog, DropdownButton, type ActionEntry } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { send } from "@/shared/hr/hr-records";
import { RecordProblem, RecordText } from "@/shared/hr/record-problem";
import { appealOutcomes, CaseKind, caseKinds, caseOutcomes, CaseStatus, caseStatuses, staffCasePermissions as keys, staffCasesApi, staffCaseSchema, type StaffCase } from "@/shared/hr/staff-cases-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { CaseDialog } from "./case-dialog";
import { casesRoot } from "./cases-page";
import { AppealAnswerDialog, CaseTextDialog, DecisionDialog, HearingDialog } from "./step-dialogs";

const list = { label: "Discipline and grievances", to: casesRoot };
type Step = "note" | "hearing" | "decide" | "appeal" | "answer" | "close" | "edit";
const signed = (name: string | null, at: string | null) => [name, formatDateTime(at)].filter(Boolean).join(", ");

/** What can be done next. The server checks the same, and refuses an appeal answered by whoever decided. */
export function caseSteps({ status, decidedByMe }: Pick<StaffCase, "status" | "decidedByMe">): Step[] {
  switch (status) {
    case CaseStatus.Open: case CaseStatus.HearingPlanned: return ["note", "hearing", "decide", "edit"];
    case CaseStatus.Decided: return ["note", "appeal", "close"];
    case CaseStatus.Appealed: return decidedByMe ? ["note"] : ["note", "answer"];
    case CaseStatus.Closed: return [];
  }
}

function CaseView({ item }: { item: StaffCase }) {
  const [end] = staffCasesApi.useCloseStaffCaseMutation();
  const editing = usePermissionAction(keys.edit);
  const [dialog, setDialog] = useState<Step | null>(null);
  const close = () => setDialog(null), steps = caseSteps(item);
  const menu: Record<Step, ActionEntry> = {
    note: { id: "note", label: "Add note", icon: FileText, require: keys.edit, onSelect: () => setDialog("note") },
    hearing: { id: "hearing", label: item.hearingAt ? "Change hearing" : "Plan hearing", icon: Calendar, require: keys.edit, onSelect: () => setDialog("hearing") },
    decide: { id: "decide", label: "Record decision", icon: Gavel, require: keys.decide, onSelect: () => setDialog("decide") },
    appeal: { id: "appeal", label: "Record appeal", icon: Scale, require: keys.edit, onSelect: () => setDialog("appeal") },
    answer: { id: "answer", label: "Answer appeal", icon: Gavel, require: keys.decide, onSelect: () => setDialog("answer") },
    close: { id: "close", label: "Close case", icon: Lock, require: keys.edit, separated: true, onSelect: () => setDialog("close") },
    edit: { id: "edit", label: "Edit", icon: Pencil, require: keys.edit, separated: true, onSelect: () => setDialog("edit") },
  };
  return <section className="page-fill">
    <PageHeader title={item.title} crumbs={[list, { label: item.title }]} actions={steps.length ? <DropdownButton label="Case actions" icon={Settings2} items={steps.map((step) => menu[step])} /> : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={item.status === CaseStatus.Closed ? "outline" : "secondary"}>{caseStatuses[item.status]}</Badge><Badge variant="outline">{caseKinds[item.kind]}</Badge>
      {item.status === CaseStatus.Appealed && item.decidedByMe ? <p className="text-muted-foreground">You made the decision, so someone else answers the appeal.</p> : null}</div>
    <KeyFacts>
      <KeyFact label={item.kind === CaseKind.Grievance ? "Raised by" : "About"} value={item.employeeName} note={[item.staffNumber, item.department].filter(Boolean).join(", ")} /><KeyFact label="Happened on" value={formatDate(item.happenedOn) ?? "Not recorded"} />
      <KeyFact label="Opened by" value={item.openedBy ?? "Not recorded"} note={formatDateTime(item.createdAt)} /><KeyFact label="Hearing" value={formatDateTime(item.hearingAt) ?? "Not planned"} note={item.hearingPlace} />
      <KeyFact label="Outcome" value={item.outcome === null ? "Not decided" : caseOutcomes[item.outcome]} note={item.outcomeUntil ? `${item.outcomeFrom ? `From ${formatDate(item.outcomeFrom) ?? ""} until` : "Until"} ${formatDate(item.outcomeUntil) ?? ""}` : null} />
    </KeyFacts>
    <RecordText title="What happened" text={item.details} />
    {item.decidedAt ? <div className="space-y-1"><RecordText title="Decision" text={item.outcomeReason} /><p className="text-sm text-muted-foreground">{signed(item.decidedBy, item.decidedAt)}</p></div> : null}
    {item.appealedAt ? <div className="space-y-1"><RecordText title="Appeal" text={item.appealReason} /><p className="text-sm text-muted-foreground">{formatDateTime(item.appealedAt)}</p></div> : null}
    {item.appealOutcome !== null ? <div className="space-y-1"><RecordText title={`Answer to the appeal: ${appealOutcomes[item.appealOutcome] ?? ""}`} text={item.appealAnswer} /><p className="text-sm text-muted-foreground">{signed(item.appealDecidedBy, item.appealDecidedAt)}</p></div> : null}
    <section className="min-w-0 space-y-2"><h2 className="text-sm font-semibold">Notes</h2>
      {item.notes.length ? <ul className="space-y-2">{item.notes.map((note) => <li key={note.id} className="ui-card border bg-card text-sm"><p className="whitespace-pre-wrap break-words">{note.text}</p><p className="text-muted-foreground">{signed(note.by, note.createdAt)}</p></li>)}</ul>
        : <p className="text-sm text-muted-foreground">No notes yet.</p>}</section>
    {dialog === "edit" ? <CaseDialog item={item} onClose={close} /> : null}
    {dialog === "note" || dialog === "appeal" ? <CaseTextDialog item={item} step={dialog} onClose={close} /> : null}
    {dialog === "hearing" ? <HearingDialog item={item} onClose={close} /> : null}
    {dialog === "decide" ? <DecisionDialog item={item} onClose={close} /> : null}
    {dialog === "answer" ? <AppealAnswerDialog item={item} onClose={close} /> : null}
    {dialog === "close" ? <ConfirmActionDialog require={keys.edit} destructive={false} title="Close this case?" description="Close it once the time to appeal has passed. It stays on record and can no longer be appealed." confirmLabel="Close case" busyLabel="Closing…" onClose={close}
      onConfirm={() => send(editing.check, () => end(item.id), "Case closed")} /> : null}
  </section>;
}

export function StaffCasePage() {
  const { id } = useParams();
  const query = staffCasesApi.useStaffCaseQuery(id ?? "", { skip: !id });
  const parsed = useMemo(() => query.currentData ? staffCaseSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading case" groups={2} />;
  if (parsed?.success) return <CaseView item={parsed.data} />;
  return <RecordProblem title="Case" list={list} message={!id ? "The case is missing from the address." : query.error ? apiErrorMessage(query.error) : "The server returned a case the app could not read."} onRetry={id ? () => { void query.refetch(); } : undefined} />;
}
