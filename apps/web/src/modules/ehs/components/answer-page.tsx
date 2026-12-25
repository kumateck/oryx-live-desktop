import { useMemo } from "react";
import { useParams } from "react-router";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { auditAudit, useOwnAuditQuery } from "../api/audit-api";
import { inspectionAudit, useOwnInspectionQuery } from "../api/inspection-api";
import { isAnswering } from "../lib/inspections";
import { myWorkPath } from "../lib/reports";
import { auditSchema } from "../schemas/audit-schema";
import { inspectionSchema } from "../schemas/inspection-schema";
import { Answering } from "./answering";
import { AnswerHeading, ClosingNotes } from "./answer-heading";
import { InspectionAnswers } from "./inspection-answers";
import { RecordProblem } from "./record-problem";
import { ReportFiles } from "./report-files";

const back = { to: myWorkPath, label: "My EHS work" };
/** Where the inspector answers the questions; afterwards they can still read what they sent. */
export function AnswerPage() {
  const { id = "" } = useParams();
  const query = useOwnInspectionQuery({ ...inspectionAudit, id }, { skip: !id });
  const inspection = useMemo(() => { const parsed = inspectionSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading the inspection" groups={3} />;
  if (!inspection) return <RecordProblem title="This inspection is unavailable" message={query.error ? apiErrorMessage(query.error) : "The server returned an inspection this app could not read."} back={back} onRetry={() => void query.refetch()} />;
  if (isAnswering(inspection.status)) return <Answering key={inspection.id} inspection={inspection} />;
  return <article className="min-w-0 max-w-3xl space-y-4"><AnswerHeading inspection={inspection} /><InspectionAnswers questions={inspection.questions} /><ReportFiles owner="Inspection" recordId={inspection.id} askInjury={false} files={inspection.files} open={false} title="Other files" /></article>;
}

/** Where the lead auditor and the team answer the questions of an audit. */
export function AuditAnswerPage() {
  const { id = "" } = useParams();
  const query = useOwnAuditQuery({ ...auditAudit, id }, { skip: !id });
  const audit = useMemo(() => { const parsed = auditSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading the audit" groups={3} />;
  if (!audit) return <RecordProblem title="This audit is unavailable" message={query.error ? apiErrorMessage(query.error) : "The server returned an audit this app could not read."} back={back} onRetry={() => void query.refetch()} />;
  if (isAnswering(audit.status)) return <Answering key={audit.id} inspection={audit} audit={audit} />;
  return <article className="min-w-0 max-w-3xl space-y-4"><AnswerHeading inspection={audit} audit={audit} />{audit.closingNotes ? <ClosingNotes notes={audit.closingNotes} /> : null}
    <InspectionAnswers questions={audit.questions} /><ReportFiles owner="Inspection" recordId={audit.id} askInjury={false} files={audit.files} open={false} title="Other files" /></article>;
}
