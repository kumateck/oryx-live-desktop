import { useState } from "react";
import { ListChecks, Play, TriangleAlert } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { useAccess } from "@/shared/auth/use-access";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { reportAudit, useMakeIncidentMutation, useReportChanges } from "../api/report-api";
import { useReport } from "../hooks/use-report";
import { costKeys, incident, inProgress, observation, reported, reportKinds, stepsPath, workRelatedLabels, type ReportKind } from "../lib/reports";
import { ofReport } from "../lib/records";
import type { Report } from "../schemas/report-schema";
import { IncidentCostsPanel } from "./incident-costs";
import { RecordActions } from "./record-actions";
import { ClosingNote, MissingToClose } from "./record-closing";
import { RecordFindings } from "./record-findings";
import { RecordPrint } from "./record-print";
import { RecordProblem } from "./record-problem";
import { RecordStepDialog, useRecordSteps } from "./record-steps";
import { ReportStatusBadge, ReportWarnings } from "./report-badges";
import { ReportFiles } from "./report-files";
import { ReportHistory } from "./report-history";
import { ReportPeople } from "./report-people";

type TabId = "details" | "people" | "findings" | "costs" | "actions" | "files" | "history";

function Text({ title, value }: { title: string; value: string | null }) {
  return <section className="ui-card border bg-card"><h2 className="mb-2 text-sm font-semibold">{title}</h2><p className={`whitespace-pre-wrap break-words text-sm ${value ? "" : "text-muted-foreground"}`}>{value ?? "–"}</p></section>;
}

function Details({ report }: { report: Report }) {
  return <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    <div className="min-w-0 space-y-4"><Text title="Details" value={report.details} /><Text title="Root cause" value={report.rootCause} /><Text title="Notes" value={report.notes} /></div>
    <div className="min-w-0 space-y-4">{report.status === inProgress ? <MissingToClose report={report} /> : null}<DetailGroup title="Facts">
      <DetailItem label="Happened" value={formatDateTime(report.happenedAt)} /><DetailItem label={report.otherSites.length ? "Main site" : "Site"} value={report.site?.name} />{report.otherSites.length ? <DetailItem label="Other sites" value={report.otherSites.map((site) => site.name).join(", ")} /> : null}<DetailItem label="Exact place" value={report.exactPlace} /><DetailItem label="Department" value={report.department?.name} />
      <DetailItem label="Types" value={report.types.map((type) => type.name).join(", ")} />
      {report.kind === incident ? <><DetailItem label="Severity" value={report.severity?.name} /><DetailItem label="Work related" value={workRelatedLabels[report.workRelated]} /></> : null}
      <DetailItem label="Reported by" value={report.reportedBy} />{report.reportedFor ? <DetailItem label="Reported for" value={report.reportedFor} /> : null}<DetailItem label="Reported" value={formatDateTime(report.reportedAt)} />
      {report.closedAt ? <DetailItem label="Closed" value={[formatDateTime(report.closedAt), report.closedBy].filter(Boolean).join(" · ")} /> : null}
    </DetailGroup></div>
  </div>;
}

function Record({ report }: { report: Report }) {
  const info = reportKinds[report.kind], open = report.status === reported || report.status === inProgress;
  const navigate = useNavigate();
  const { has } = useAccess();
  const { start } = useReportChanges(report.kind);
  const [makeIncident] = useMakeIncidentMutation();
  const [dialog, setDialog] = useState<"start" | "incident" | null>(null);
  const tabs: TabItem<TabId>[] = [{ id: "details", label: "Details" }, { id: "people", label: `People (${report.injuryDetailsHidden ? report.involvedCount + report.people.length : report.people.length})` }, { id: "findings", label: "Findings" }, ...(report.kind === incident && has(costKeys.view) ? [{ id: "costs", label: "Costs" } as const] : []), { id: "actions", label: "Actions" }, { id: "files", label: `Files (${report.files.length})` }, { id: "history", label: "History" }];
  const [tab, setTab] = useTabParam(tabs, "details");
  const steps = useRecordSteps(report);
  const mayEdit = has(info.keys.edit), mayTurn = report.kind === observation && report.status === inProgress && mayEdit && has(reportKinds[incident].keys.edit);
  const actions = [
    ...(has(info.keys.print) ? [<RecordPrint key="print" on={report.kind === incident ? "incident" : "observation"} id={report.id} number={report.number} />] : []),
    ...steps.buttons,
    ...(mayTurn ? [<Button key="incident" type="button" size="sm" variant="outline" onClick={() => setDialog("incident")}><TriangleAlert />Make it an incident</Button>] : []),
    ...(mayEdit && report.status === inProgress ? [<Button key="edit" asChild size="sm"><Link to={stepsPath(info, report.id)}><ListChecks />Complete in steps</Link></Button>] : []),
    ...(mayEdit && report.status === reported ? [<Button key="start" type="button" size="sm" onClick={() => setDialog("start")}><Play />Start</Button>] : []),
  ];
  return <article className="min-w-0 space-y-4">
    <PageHeader title={report.title} crumbs={[{ label: info.title, to: info.root }, { label: report.number }]} actions={actions.length ? actions : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium text-muted-foreground">{report.number}</span><ReportStatusBadge status={report.status} /><ReportWarnings {...report} />
      {report.status === reported ? <p className="text-muted-foreground">Nobody has started on this yet.</p> : null}</div>
    <ClosingNote report={report} />
    <Tabs label={`Parts of ${report.number}`} tabs={tabs} active={tab} onSelect={setTab}>
      {tab === "details" ? <Details report={report} /> : tab === "people" ? <ReportPeople report={report} /> : tab === "findings" ? <RecordFindings record={ofReport(report)} /> : tab === "costs" ? <IncidentCostsPanel report={report} /> : tab === "actions" ? <RecordActions record={ofReport(report)} /> : tab === "files" ? <ReportFiles recordId={report.id} askInjury={report.kind === incident} files={report.files} open={open && mayEdit} /> : <ReportHistory kind={report.kind} id={report.id} />}
    </Tabs>
    <RecordStepDialog report={report} step={steps.step} onClose={steps.end} />
    {dialog === "start" ? <ConfirmActionDialog title={`Start on ${report.number}`} description="From now on the EHS team changes this report, and the person who reported it can only follow it." confirmLabel="Start" busyLabel="Starting…" destructive={false} require={info.keys.edit} onClose={() => setDialog(null)}
      onConfirm={async () => { const result = await start({ ...reportAudit, id: report.id, domainEntitiesEhsEhsVersionRequest: { version: report.version } }); if ("error" in result) return apiErrorMessage(result.error); toast.success(`${report.number} started`); return null; }} /> : null}
    {dialog === "incident" ? <ConfirmActionDialog title="Make this an incident" description={`${report.number} becomes an incident with a new number. Its types must be chosen again, and the people involved are then shown only to those who may see injury details. This cannot be undone.`} confirmLabel="Make it an incident" busyLabel="Changing…" destructive={false}
      require={{ kind: "all", permissions: [reportKinds[observation].keys.edit, reportKinds[incident].keys.edit] }} onClose={() => setDialog(null)}
      onConfirm={async () => { const result = await makeIncident({ ...reportAudit, id: report.id, domainEntitiesEhsEhsVersionRequest: { version: report.version } }); if ("error" in result) return apiErrorMessage(result.error);
        toast.success("This is now an incident"); void navigate(`${reportKinds[incident].root}/${report.id}`, { replace: true }); return null; }} /> : null}
  </article>;
}

/** One incident or observation, for people who may see the whole record. */
export function RecordPage({ kind }: { kind: ReportKind }) {
  const { id = "" } = useParams();
  const info = reportKinds[kind];
  const { query, report } = useReport(kind, id);
  if (query.isLoading) return <DetailPageSkeleton label={`Loading the ${info.one}`} groups={3} />;
  if (!report) return <RecordProblem title={`This ${info.one} is unavailable`} message={query.error ? apiErrorMessage(query.error) : "The server returned a record this app could not read."} back={{ to: info.root, label: info.title }} onRetry={() => void query.refetch()} />;
  return <Record report={report} />;
}
