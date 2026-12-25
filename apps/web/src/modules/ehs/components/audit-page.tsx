import { useMemo, useState } from "react";
import { ClipboardPen, Pencil, Undo2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReasonDialog } from "@/shared/actions/reason-dialog";
import { useAccess } from "@/shared/auth/use-access";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { auditAudit, useAuditHistoryQuery, useAuditQuery, useReturnAuditMutation } from "../api/audit-api";
import { findingKeys } from "../lib/actions";
import { auditAnswerPath, auditKeys, auditsPath, auditTypeLabels } from "../lib/audits";
import { ehsPermissions } from "../lib/ehs";
import { inspectionAwaitingClosure, inspectionCancelled, isAnswering, submitted } from "../lib/inspections";
import { ofAudit } from "../lib/records";
import { auditSchema, type Audit } from "../schemas/audit-schema";
import { ClosingNotes, plannedDays } from "./answer-heading";
import { AuditDialog } from "./audit-dialog";
import { FindingDialog } from "./finding-dialog";
import { InspectionAnswers } from "./inspection-answers";
import { InspectionStatusBadge } from "./inspection-badges";
import { RecordActions } from "./record-actions";
import { ClosingState, MissingCard } from "./record-closing";
import { RecordFindings } from "./record-findings";
import { RecordPrint } from "./record-print";
import { RecordProblem } from "./record-problem";
import { AuditStepDialog, useAuditSteps } from "./record-steps";
import { ReportFiles } from "./report-files";
import { HistoryOf } from "./report-history";

type TabId = "answers" | "details" | "findings" | "actions" | "files" | "history";
const tabs: TabItem<TabId>[] = [{ id: "answers", label: "Answers" }, { id: "details", label: "Details" }, { id: "findings", label: "Findings" }, { id: "actions", label: "Actions" }, { id: "files", label: "Files" }, { id: "history", label: "History" }];

function Words({ title, text }: { title: string; text: string | null }) {
  return <section className="ui-card border bg-card"><h2 className="mb-2 text-sm font-semibold">{title}</h2><p className={`whitespace-pre-wrap break-words text-sm ${text ? "" : "text-muted-foreground"}`}>{text ?? "–"}</p></section>;
}

function Details({ audit }: { audit: Audit }) {
  const { has } = useAccess();
  return <div className="grid gap-4 lg:grid-cols-2">
    <DetailGroup title="Facts">
      <DetailItem label="Type" value={auditTypeLabels[audit.type]} /><DetailItem label="Standard" value={audit.standard} /><DetailItem label="Checklist" value={audit.checklistName ?? "None"} /><DetailItem label="Sites" value={audit.sites.map((site) => site.name).join(", ")} />
      <DetailItem label="Planned" value={plannedDays(audit)} /><DetailItem label="Lead auditor" value={audit.inspector} /><DetailItem label="Team" value={audit.team.map((person) => person.name).join(", ")} />
      <DetailItem label="From outside" value={audit.outsiders.map((person) => person.organisation ? `${person.name} (${person.organisation})` : person.name).join(", ")} />
      <DetailItem label="Planned by" value={audit.createdBy} /><DetailItem label="Made" value={formatDateTime(audit.createdAt)} />{audit.submittedAt ? <DetailItem label="Submitted" value={formatDateTime(audit.submittedAt)} /> : null}
      {audit.closedAt ? <DetailItem label="Closed" value={[formatDateTime(audit.closedAt), audit.closedBy].filter(Boolean).join(" · ")} /> : null}
    </DetailGroup>
    <div className="space-y-4">{audit.status === submitted && has(auditKeys.askToClose) ? <MissingCard items={audit.missingToClose} /> : null}<Words title="Scope" text={audit.scope} /><Words title="Notes for the auditors" text={audit.notes} /></div>
  </div>;
}

function Answers({ audit, onFinding }: { audit: Audit; onFinding: ((questionId: string) => void) | undefined }) {
  return <div className="space-y-4">{audit.closingNotes ? <ClosingNotes notes={audit.closingNotes} /> : null}
    {audit.questions.length ? <InspectionAnswers questions={audit.questions} onFinding={onFinding} /> : <p className="text-sm text-muted-foreground">This audit has no checklist.{audit.closingNotes ? "" : " The lead auditor writes closing notes when it is submitted."}</p>}</div>;
}

function History({ id }: { id: string }) { return <HistoryOf query={useAuditHistoryQuery({ ...auditAudit, id })} />; }

function OneAudit({ audit }: { audit: Audit }) {
  const { has } = useAccess();
  const [tab, setTab] = useTabParam(tabs, "answers");
  const [step, setStep] = useState<{ name: "edit" | "return"; version: number } | null>(null), [questionId, setQuestionId] = useState<string | null>(null);
  const [giveBack] = useReturnAuditMutation(), closing = useAuditSteps(audit);
  const go = (name: "edit" | "return") => () => setStep({ name, version: audit.version });
  const end = () => setStep(null), working = isAnswering(audit.status), record = ofAudit(audit), { id, number } = audit;
  const buttons = [
    ...(has(auditKeys.print) ? [<RecordPrint key="print" on="audit" id={id} number={number} />] : []),
    ...closing.buttons,
    ...(audit.status === submitted && !audit.hasFollowUp && has(auditKeys.giveBack) ? [<Button key="to-auditors" type="button" size="sm" variant="outline" onClick={go("return")}><Undo2 />Return to the auditors</Button>] : []),
    ...(working && has(auditKeys.edit) ? [<Button key="edit" type="button" size="sm" variant="outline" onClick={go("edit")}><Pencil />Edit</Button>] : []),
    ...(working && audit.isMine && has(ehsPermissions.ownWork) ? [<Button key="answer" asChild size="sm"><Link to={auditAnswerPath(id)}><ClipboardPen />{audit.questions.length ? "Answer the questions" : "Carry out the audit"}</Link></Button>] : []),
  ];
  return <article className="min-w-0 space-y-4">
    <PageHeader title={audit.title} crumbs={[{ label: "EHS audits", to: auditsPath }, { label: number }]} actions={buttons.length ? buttons : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium text-muted-foreground">{number}</span><InspectionStatusBadge status={audit.status} />{audit.overdue ? <Badge variant="destructive">Overdue</Badge> : null}
      <p className="text-muted-foreground">{[auditTypeLabels[audit.type], plannedDays(audit), working ? `led by ${audit.inspector ?? "nobody with an account"}` : null].filter(Boolean).join(" · ")}</p></div>
    {audit.returnReason ? <p className="whitespace-pre-wrap break-words text-sm">Returned: {audit.returnReason}</p> : null}
    <ClosingState report={audit} waiting={audit.status === inspectionAwaitingClosure} cancelled={audit.status === inspectionCancelled} back="Back with the EHS team" />
    <Tabs label={`Parts of ${number}`} tabs={tabs} active={tab} onSelect={setTab}>
      {tab === "answers" ? <Answers audit={audit} onFinding={record.open && has(findingKeys.add) ? setQuestionId : undefined} /> : tab === "details" ? <Details audit={audit} /> : tab === "findings" ? <RecordFindings record={record} /> : tab === "actions" ? <RecordActions record={record} />
        : tab === "files" ? <ReportFiles owner="Inspection" recordId={id} askInjury={false} files={audit.files} open={working && has(auditKeys.edit)} /> : <History id={id} />}
    </Tabs>
    {questionId ? <FindingDialog record={record} finding={null} questionId={questionId} onClose={() => setQuestionId(null)} /> : null}
    {step?.name === "edit" ? <AuditDialog audit={audit} onClose={end} /> : null}
    {step?.name === "return" ? <ReasonDialog title={`Return ${number} to the auditors`} description="The lead auditor and the team read your reason and can change the answers." label="What must be corrected?" confirmLabel="Return" busyLabel="Returning…" require={auditKeys.giveBack} onClose={end}
      onConfirm={async (reason) => { const result = await giveBack({ ...auditAudit, id, domainEntitiesEhsEhsReasonRequest: { reason, version: step.version } }); if ("error" in result) return apiErrorMessage(result.error); toast.success(`${number} returned`); return null; }} /> : null}
    <AuditStepDialog audit={audit} step={closing.step} onClose={closing.end} />
  </article>;
}

/** One audit, for people who may see the whole record. */
export function AuditPage() {
  const { id = "" } = useParams();
  const query = useAuditQuery({ ...auditAudit, id }, { skip: !id });
  const audit = useMemo(() => { const parsed = auditSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading the audit" groups={3} />;
  if (!audit) return <RecordProblem title="This audit is unavailable" message={query.error ? apiErrorMessage(query.error) : "The server returned an audit this app could not read."} back={{ to: auditsPath, label: "EHS audits" }} onRetry={() => void query.refetch()} />;
  return <OneAudit audit={audit} />;
}
