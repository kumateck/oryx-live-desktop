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
import { inspectionAudit, useInspectionHistoryQuery, useInspectionQuery, useReturnInspectionMutation } from "../api/inspection-api";
import { findingKeys, showDay } from "../lib/actions";
import { ehsPermissions } from "../lib/ehs";
import { answerPath, inspectionAwaitingClosure, inspectionCancelled, inspectionKeys, inspectionsPath, isAnswering, submitted } from "../lib/inspections";
import { ofInspection } from "../lib/records";
import { inspectionSchema, type Inspection } from "../schemas/inspection-schema";
import { FindingDialog } from "./finding-dialog";
import { InspectionAnswers } from "./inspection-answers";
import { InspectionStatusBadge } from "./inspection-badges";
import { InspectionDialog } from "./inspection-dialog";
import { RecordActions } from "./record-actions";
import { ClosingState, MissingCard } from "./record-closing";
import { RecordFindings } from "./record-findings";
import { RecordPrint } from "./record-print";
import { RecordProblem } from "./record-problem";
import { InspectionStepDialog, useInspectionSteps } from "./record-steps";
import { ReportFiles } from "./report-files";
import { HistoryOf } from "./report-history";

type TabId = "answers" | "details" | "findings" | "actions" | "files" | "history";
const tabs: TabItem<TabId>[] = [{ id: "answers", label: "Answers" }, { id: "details", label: "Details" }, { id: "findings", label: "Findings" }, { id: "actions", label: "Actions" }, { id: "files", label: "Files" }, { id: "history", label: "History" }];

function Details({ inspection }: { inspection: Inspection }) {
  const { has } = useAccess();
  return <div className="grid gap-4 lg:grid-cols-2">
    <DetailGroup title="Facts">
      <DetailItem label="Checklist" value={inspection.checklistName} /><DetailItem label="Sites" value={inspection.sites.map((site) => site.name).join(", ")} /><DetailItem label="Inspector" value={inspection.inspector} /><DetailItem label="Due" value={showDay(inspection.dueDate)} />
      <DetailItem label="Given by" value={inspection.createdBy} /><DetailItem label="Given" value={formatDateTime(inspection.createdAt)} />{inspection.submittedAt ? <DetailItem label="Submitted" value={formatDateTime(inspection.submittedAt)} /> : null}
      {inspection.closedAt ? <DetailItem label="Closed" value={[formatDateTime(inspection.closedAt), inspection.closedBy].filter(Boolean).join(" · ")} /> : null}
    </DetailGroup>
    <div className="space-y-4">{inspection.status === submitted && has(inspectionKeys.askToClose) ? <MissingCard items={inspection.missingToClose} /> : null}<section className="ui-card border bg-card"><h2 className="mb-2 text-sm font-semibold">Notes for the inspector</h2><p className={`whitespace-pre-wrap break-words text-sm ${inspection.notes ? "" : "text-muted-foreground"}`}>{inspection.notes ?? "–"}</p></section></div>
  </div>;
}

function History({ id }: { id: string }) { return <HistoryOf query={useInspectionHistoryQuery({ ...inspectionAudit, id })} />; }

function OneInspection({ inspection }: { inspection: Inspection }) {
  const { has } = useAccess();
  const [tab, setTab] = useTabParam(tabs, "answers");
  const [step, setStep] = useState<{ name: "edit" | "return"; version: number } | null>(null), [questionId, setQuestionId] = useState<string | null>(null);
  const [giveBack] = useReturnInspectionMutation(), closing = useInspectionSteps(inspection);
  const go = (name: "edit" | "return") => () => setStep({ name, version: inspection.version });
  const end = () => setStep(null), working = isAnswering(inspection.status), record = ofInspection(inspection), { id, number } = inspection;
  const finished = (result: { error?: unknown }, text: string) => { if (result.error) return apiErrorMessage(result.error); toast.success(text); return null; };
  const buttons = [
    ...(has(inspectionKeys.print) ? [<RecordPrint key="print" on="inspection" id={id} number={number} />] : []),
    ...closing.buttons,
    ...(inspection.status === submitted && !inspection.hasFollowUp && has(inspectionKeys.giveBack) ? [<Button key="to-inspector" type="button" size="sm" variant="outline" onClick={go("return")}><Undo2 />Return to the inspector</Button>] : []),
    ...(working && has(inspectionKeys.edit) ? [<Button key="edit" type="button" size="sm" variant="outline" onClick={go("edit")}><Pencil />Edit</Button>] : []),
    ...(working && inspection.isMine && has(ehsPermissions.ownWork) ? [<Button key="answer" asChild size="sm"><Link to={answerPath(id)}><ClipboardPen />Answer the questions</Link></Button>] : []),
  ];
  return <article className="min-w-0 space-y-4">
    <PageHeader title={inspection.title} crumbs={[{ label: "Inspections", to: inspectionsPath }, { label: number }]} actions={buttons.length ? buttons : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium text-muted-foreground">{number}</span><InspectionStatusBadge status={inspection.status} />{inspection.overdue ? <Badge variant="destructive">Overdue</Badge> : null}
      {working ? <p className="text-muted-foreground">{inspection.inspector ?? "The inspector"} still answers the questions.</p> : null}</div>
    {inspection.returnReason ? <p className="whitespace-pre-wrap break-words text-sm">Returned: {inspection.returnReason}</p> : null}
    <ClosingState report={inspection} waiting={inspection.status === inspectionAwaitingClosure} cancelled={inspection.status === inspectionCancelled} back="Back with the EHS team" />
    <Tabs label={`Parts of ${number}`} tabs={tabs} active={tab} onSelect={setTab}>
      {tab === "answers" ? <InspectionAnswers questions={inspection.questions} onFinding={record.open && has(findingKeys.add) ? setQuestionId : undefined} /> : tab === "details" ? <Details inspection={inspection} /> : tab === "findings" ? <RecordFindings record={record} /> : tab === "actions" ? <RecordActions record={record} />
        : tab === "files" ? <ReportFiles owner="Inspection" recordId={id} askInjury={false} files={inspection.files} open={working && has(inspectionKeys.edit)} /> : <History id={id} />}
    </Tabs>
    {questionId ? <FindingDialog record={record} finding={null} questionId={questionId} onClose={() => setQuestionId(null)} /> : null}
    {step?.name === "edit" ? <InspectionDialog inspection={inspection} onClose={end} /> : null}
    {step?.name === "return" ? <ReasonDialog title={`Return ${number} to the inspector`} description={`${inspection.inspector ?? "The inspector"} gets it back, reads your reason and can change the answers.`} label="What must be corrected?" confirmLabel="Return" busyLabel="Returning…" require={inspectionKeys.giveBack} onClose={end}
      onConfirm={async (reason) => finished(await giveBack({ ...inspectionAudit, id, domainEntitiesEhsEhsReasonRequest: { reason, version: step.version } }), `${number} returned`)} /> : null}
    <InspectionStepDialog inspection={inspection} step={closing.step} onClose={closing.end} />
  </article>;
}

/** One inspection, for people who may see the whole record. */
export function InspectionPage() {
  const { id = "" } = useParams();
  const query = useInspectionQuery({ ...inspectionAudit, id }, { skip: !id });
  const inspection = useMemo(() => { const parsed = inspectionSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading the inspection" groups={3} />;
  if (!inspection) return <RecordProblem title="This inspection is unavailable" message={query.error ? apiErrorMessage(query.error) : "The server returned an inspection this app could not read."} back={{ to: inspectionsPath, label: "Inspections" }} onRetry={() => void query.refetch()} />;
  return <OneInspection inspection={inspection} />;
}
