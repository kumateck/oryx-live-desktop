import type { ReactNode } from "react";
import { formatDateTime } from "@/shared/format/dates";
import { PrintFacts, PrintHeader, PrintTable, type PrintColumn } from "@/shared/print/print-sheet";
import type { PrintPictures } from "../hooks/use-print-pictures";
import { actionStatusLabels, showDay } from "../lib/actions";
import { bySection, shownAnswer } from "../lib/answers";
import { auditTypeLabels } from "../lib/audits";
import { inspectionStatusLabels } from "../lib/inspections";
import { placedFiles, printTitles, type PlacedFile, type PrintedKind } from "../lib/prints";
import { incident, involved, statusLabels, workRelatedLabels } from "../lib/reports";
import type { Finding } from "../schemas/action-schema";
import type { Audit } from "../schemas/audit-schema";
import type { AnsweredQuestion, Inspection } from "../schemas/inspection-schema";
import type { Printed, PrintedAction } from "../schemas/print-schema";
import type { Report, ReportFile, ReportPerson } from "../schemas/report-schema";
import { rateTimesQuantity, showMoney } from "../lib/costs";
import type { IncidentCost, IncidentCosts } from "../schemas/cost-schema";
import { plannedDays } from "./answer-heading";

const listed = (items: readonly { name: string }[]) => items.map((item) => item.name).join(", ");
/** When, and by whom. */
const step = (at: string | null, by: string | null) => at ? [formatDateTime(at), by].filter(Boolean).join(", ") : null;
const yesNo = (value: boolean) => value ? "Yes" : "No";
const outsider = (person: { name: string; organisation: string | null }) => person.organisation ? `${person.name} (${person.organisation})` : person.name;

function Text({ title, value }: { title: string; value: string | null }) { return value ? <><h2 className="print-section">{title}</h2><p className="print-text">{value}</p></> : null; }
/** The files of one part, by name. */
function Names({ files }: { files: readonly ReportFile[] }) { return files.length ? <small>Files: {listed(files)}</small> : null; }
function Lines({ children }: { children: string }) { return <span className="whitespace-pre-wrap">{children}</span>; }

/** What every kind of record says about its end. */
const ending = ({ closureRequestedAt, closureRequestedBy, closedAt, closedBy }: Report | Inspection) => [{ label: "Asked to close", value: step(closureRequestedAt, closureRequestedBy) }, { label: "Closed", value: step(closedAt, closedBy) }];

function ReportParts({ report, withInjuries }: { report: Report; withInjuries: boolean }) {
  const isIncident = report.kind === incident;
  const people: PrintColumn<ReportPerson>[] = [
    { id: "name", header: "Name", cell: (person) => person.name }, { id: "company", header: "Company", cell: (person) => person.company ?? "–" }, { id: "role", header: "Part", cell: (person) => person.role === involved ? "Involved" : "Witness", width: "14%" },
    ...(isIncident && withInjuries ? [{ id: "injuries", header: "Injuries", cell: (person: ReportPerson) => <>{listed(person.injuries) || "–"}{person.fatal ? <strong> · Fatal</strong> : null}</> }] : []),
  ];
  return <>
    <PrintFacts facts={[{ label: "Status", value: statusLabels[report.status] }, { label: "Happened", value: formatDateTime(report.happenedAt) }, { label: report.otherSites.length ? "Main site" : "Site", value: report.site?.name }, ...(report.otherSites.length ? [{ label: "Other sites", value: listed(report.otherSites) }] : []), { label: "Exact place", value: report.exactPlace }, { label: "Department", value: report.department?.name },
      { label: "Types", value: listed(report.types) }, ...(isIncident ? [{ label: "Severity", value: report.severity?.name }, { label: "Work related", value: workRelatedLabels[report.workRelated] }, { label: "Somebody hurt", value: yesNo(report.somebodyHurt) }] : []), { label: "Still dangerous", value: yesNo(report.stillDangerous) },
      { label: "Reported", value: step(report.reportedAt, report.reportedBy) }, { label: "Reported for", value: report.reportedFor }, ...ending(report), { label: "Reason", value: report.statusReason }]} />
    <Text title="What happened" value={report.details} /><Text title="Root cause" value={report.rootCause} /><Text title="Notes" value={report.notes} />
    <h2 className="print-section">People</h2>
    {report.injuryDetailsHidden && report.involvedCount ? <p className="print-text">{report.involvedCount} {report.involvedCount === 1 ? "person was" : "people were"} involved. Who, is left out of this sheet.</p> : null}
    {report.people.length || !(report.injuryDetailsHidden && report.involvedCount) ? <PrintTable columns={people} rows={report.people} rowKey={(person) => person.id} empty="Nobody is recorded." /> : null}
  </>;
}

const costColumns: readonly PrintColumn<IncidentCost>[] = [
  { id: "cost", header: "Cost", width: "40%", cell: (cost) => <>{cost.title}{cost.notes ? <small className="whitespace-pre-wrap">{cost.notes}</small> : null}{cost.action ? <small>For action {cost.action}</small> : null}</> }, { id: "type", header: "Type", width: "16%", cell: (cost) => cost.type.name },
  { id: "date", header: "Date", width: "12%", cell: (cost) => showDay(cost.date) }, { id: "sum", header: "Rate × quantity", width: "16%", cell: rateTimesQuantity }, { id: "total", header: "Total", width: "16%", cell: (cost) => showMoney(cost.total, cost.currency) },
];
function Costs({ costs: { costs, totals } }: { costs: IncidentCosts }) {
  return <><PrintTable caption="Costs" columns={costColumns} rows={costs} rowKey={(cost) => cost.id} empty="No costs are recorded." />
    {totals.length ? <PrintFacts facts={totals.map(({ currency, total }) => ({ label: `Total in ${currency.name}`, value: showMoney(total, currency) }))} /> : null}</>;
}

const answers: readonly PrintColumn<{ question: AnsweredQuestion; place: number }>[] = [
  { id: "no", header: "#", cell: ({ place }) => place + 1, width: "6%" }, { id: "question", header: "Question", cell: ({ question }) => <Lines>{question.text}</Lines>, width: "38%" },
  { id: "answer", header: "Answer", width: "38%", cell: ({ question }) => { const shown = shownAnswer(question); return <>{shown ? <Lines>{shown}</Lines> : question.files.length ? null : "Not answered"}{question.comment ? <small className="whitespace-pre-wrap">Comment: {question.comment}</small> : null}<Names files={question.files} /></>; } },
  { id: "by", header: "Answered", width: "18%", cell: ({ question }) => question.answeredBy || question.answeredAt ? <>{question.answeredBy}<small>{formatDateTime(question.answeredAt)}</small></> : "–" },
];

function InspectionParts({ inspection, audit }: { inspection: Inspection; audit: Audit | null }) {
  return <>
    <PrintFacts facts={[{ label: "Status", value: inspectionStatusLabels[inspection.status] }, { label: "Sites", value: listed(inspection.sites) }, { label: "Checklist", value: inspection.checklistName },
      ...(audit ? [{ label: "Type", value: auditTypeLabels[audit.type] }, { label: "Standard", value: audit.standard }, { label: "Planned", value: plannedDays(audit) }, { label: "Lead auditor", value: audit.inspector }, { label: "Team", value: listed(audit.team) }, { label: "From outside", value: audit.outsiders.map(outsider).join(", ") }]
        : [{ label: "Inspector", value: inspection.inspector }, { label: "Due", value: showDay(inspection.dueDate) }]),
      { label: audit ? "Planned by" : "Given", value: step(inspection.createdAt, inspection.createdBy) }, { label: "Submitted", value: step(inspection.submittedAt, null) }, ...ending(inspection), { label: "Reason", value: inspection.statusReason ?? inspection.returnReason }]} />
    <Text title="Scope" value={audit?.scope ?? null} /><Text title="Notes" value={inspection.notes} /><Text title="Closing notes" value={audit?.closingNotes ?? null} />
    {inspection.questions.length ? null : <p className="print-note">There is no checklist.</p>}
    {bySection(inspection.questions).map((part) => <PrintTable key={part.questions[0]?.place ?? 0} caption={part.section ?? "Answers"} columns={answers} rows={part.questions} rowKey={({ question }) => question.id} empty="" />)}
  </>;
}

const actionColumns: readonly PrintColumn<PrintedAction>[] = [
  { id: "action", header: "Action", width: "46%", cell: (action) => <><strong>{action.number}</strong> {action.title}{action.description ? <small className="whitespace-pre-wrap">{action.description}</small> : null}<Names files={action.files} /></> },
  { id: "who", header: "Responsible", width: "18%", cell: (action) => action.responsible ?? "–" }, { id: "due", header: "Due", width: "14%", cell: (action) => showDay(action.dueDate) },
  { id: "status", header: "Status", width: "22%", cell: (action) => <>{actionStatusLabels[action.status]}{action.overdue ? ", overdue" : ""}{action.doneAt ? <small>Done {formatDateTime(action.doneAt)}</small> : null}{action.closedAt ? <small>Closed {step(action.closedAt, action.closedBy)}</small> : null}</> },
];
function Actions({ caption, actions }: { caption: string; actions: readonly PrintedAction[] }) { return <PrintTable caption={caption} columns={actionColumns} rows={actions} rowKey={(action) => action.id} empty="No actions." />; }

function OneFinding({ finding, place, actions }: { finding: Finding; place: number; actions: readonly PrintedAction[] }) {
  return <section>
    <h2 className="print-section">Finding {place + 1}: {finding.title}</h2>
    <p className="print-text">{finding.description}</p>
    <PrintFacts facts={[{ label: "Type", value: finding.type.name }, { label: "Sites", value: listed(finding.sites) }, { label: "Follows from", value: finding.question }, { label: "Cause types", value: listed(finding.causeTypes) }, { label: "Cause", value: finding.cause }, { label: "Effect types", value: listed(finding.effectTypes) },
      { label: "Effect", value: finding.effect }, { label: "Criteria", value: finding.criteria }, { label: "Recommendation", value: finding.recommendation }, { label: "Files", value: listed(finding.files) }]} />
    {actions.length ? <Actions caption={`Actions from finding ${place + 1}`} actions={actions} /> : null}
  </section>;
}

const fileColumns: readonly PrintColumn<PlacedFile>[] = [
  { id: "name", header: "File", width: "44%", cell: ({ file }) => <>{file.name}{file.showsInjury ? <small>Shows an injury</small> : null}</> }, { id: "place", header: "Belongs to", width: "24%", cell: ({ place }) => place },
  { id: "added", header: "Added", width: "32%", cell: ({ file }) => step(file.addedAt, file.addedBy) },
];

/** The sheet of one record, for all four kinds. It shows what the server sent for it and asks for nothing else. */
export function PrintedRecord({ on, printed, wanted, pictures }: { on: PrintedKind; printed: Printed; wanted: readonly PlacedFile[]; pictures: PrintPictures }): ReactNode {
  const { findings, actions } = printed, audit = "audit" in printed ? printed.audit : null;
  const record = "report" in printed ? printed.report : audit ?? ("inspection" in printed ? printed.inspection : null);
  if (!record) return null;
  const files = placedFiles(printed), known = new Set(findings.map((finding) => finding.id)), others = actions.filter((action) => !action.findingId || !known.has(action.findingId));
  return <>
    <PrintHeader title={printTitles[on]} reference={record.number} />
    <h2 className="print-subject">{record.title}</h2>
    <p className="print-note">{printed.withInjuryDetails ? "This sheet has injury details." : "Injury details and pictures of injuries are left out of this sheet."}{printed.filesLeftOut ? " Files are left out too, because the person who printed it may not open them." : ""}</p>
    {"report" in printed ? <ReportParts report={printed.report} withInjuries={printed.withInjuryDetails} /> : audit ? <InspectionParts inspection={audit} audit={audit} /> : "inspection" in printed ? <InspectionParts inspection={printed.inspection} audit={null} /> : null}
    {findings.map((finding, place) => <OneFinding key={finding.id} finding={finding} place={place} actions={actions.filter((action) => action.findingId === finding.id)} />)}
    {findings.length ? null : <><h2 className="print-section">Findings</h2><p className="print-text">No findings are recorded.</p></>}
    {others.length || !actions.length ? <Actions caption={findings.length && others.length ? "Other actions" : "Actions"} actions={others} /> : null}
    {"report" in printed && printed.costs ? <Costs costs={printed.costs} /> : null}
    {files.length ? <PrintTable caption="Files" columns={fileColumns} rows={files} rowKey={({ file }) => file.id} empty="" /> : null}
    {wanted.length ? <><h2 className="print-section">Photos</h2><div className="print-pictures">{wanted.map(({ file, place }) => { const address = pictures.addresses.get(file.id);
      return <figure key={file.id}>{address ? <img src={address} alt={file.name} /> : <p className="print-text">{pictures.failed.has(file.id) ? "This photo could not be loaded." : "Loading…"}</p>}<figcaption>{place}: {file.name}</figcaption></figure>; })}</div></> : null}
  </>;
}
