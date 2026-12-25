import { useState } from "react";
import { BookCheck, ThumbsDown } from "lucide-react";
import { useParams, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useGroupReportQuery, useGroupReportsQuery } from "../api/group-api";
import { useFinanceGroup } from "../hooks/use-finance-group";
import { useRead } from "../hooks/use-read";
import { groupReportSchema, reportName, reportStatusLabel, reportSummarySchema, reportViews } from "../lib/group-statements";
import { groupPath, type FinanceGroup } from "../lib/groups";
import { decision, ledgerAudit, ledgerKeys } from "../lib/ledger";
import { GroupReportView } from "./group-report-view";
import { ReportDecisionDialog } from "./group-report-dialogs";
import { GroupExportButton } from "./group-statements-page";
import { PreviewBadge, ProblemNote, StatusBadge } from "./ledger-frame";
import { ViewButtons } from "./view-buttons";

function Report({ group, id }: { group: FinanceGroup; id: string }) {
  const me = useCurrentUser(); const [params] = useSearchParams(); const [deciding, setDeciding] = useState<"publish" | "reject" | null>(null); const base = { ...ledgerAudit.groupStatements, groupId: group.id };
  const query = useGroupReportQuery({ ...base, id }, { refetchOnMountOrArgChange: true }); const all = useGroupReportsQuery(base, { refetchOnMountOrArgChange: true });
  const report = useRead(query, groupReportSchema, "This version could not be read."); const versions = useRead(all, reportSummarySchema.array(), "The versions could not be read."); const summary = versions.data?.find((item) => item.id === id);
  const crumbs = [{ label: "Combined statements", to: `${groupPath("group-statements", group.id)}&view=versions` }]; const problem = report.problem ?? versions.problem;
  if (problem) return <article className="space-y-4"><PageHeader title="Saved version" crumbs={crumbs} /><ProblemNote message={problem} onRetry={() => { void query.refetch(); void all.refetch(); }} /></article>;
  if (!report.data || !versions.data) return <DetailPageSkeleton label="Loading version" />;
  if (!summary) return <article className="space-y-4"><PageHeader title="Saved version" crumbs={crumbs} /><ProblemNote message="This version was not found." /></article>;
  const view = reportViews.find((item) => item.view === params.get("view"))?.view ?? "profit-and-loss"; const waiting = summary.status === decision.waiting; const mine = summary.createdById === me?.id;
  return <article className="page-fill"><PageHeader title={`${group.name}, version ${summary.version}`} crumbs={[...crumbs, { label: `Version ${summary.version}` }]} actions={<><GroupExportButton group={group.id} days={report.data} reportId={id} />
    {waiting && !mine ? <PermissionGuard require={ledgerKeys.publishGroupReport}><Button size="sm" onClick={() => setDeciding("publish")}><BookCheck />Publish</Button></PermissionGuard> : null}
    {waiting ? <PermissionGuard require={ledgerKeys.rejectGroupReport}><Button size="sm" variant="outline" className="text-destructive" onClick={() => setDeciding("reject")}><ThumbsDown />Reject</Button></PermissionGuard> : null}</>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><StatusBadge status={summary.status} label={reportStatusLabel(summary.status)} /><PreviewBadge /><span className="text-muted-foreground">{reportName(summary)}. Saved by {summary.createdBy ?? "–"} on {formatDateTime(summary.createdAt)}{summary.decidedAt ? `, ${waiting ? "" : summary.status === decision.approved ? "published" : "rejected"} by ${summary.decidedBy ?? "–"} on ${formatDateTime(summary.decidedAt)}${summary.decisionReason ? `: ${summary.decisionReason}` : ""}` : ""}</span></div>
    {waiting && mine ? <p className="text-sm text-muted-foreground">You saved this version, so another person must publish it.</p> : null}
    <ViewButtons label="Statement" views={reportViews} current={view} /><GroupReportView report={report.data} view={view} />
    {deciding ? <ReportDecisionDialog group={group.id} report={summary} publishing={deciding === "publish"} onClose={() => setDeciding(null)} /> : null}</article>;
}

/** One saved version, as it was. What this person may not open today is left out by the server. */
export function GroupReportPage() {
  const { id = "" } = useParams(); const state = useFinanceGroup();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading version" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  return state.group ? <Report key={id} group={state.group} id={id} /> : <ProblemNote message="This group was not found, or you have no access to it." />;
}
