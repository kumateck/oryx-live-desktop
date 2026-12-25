import { toast } from "sonner";
import { useNavigate } from "react-router";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePrepareGroupReportMutation, usePublishGroupReportMutation, useRejectGroupReportMutation } from "../api/group-api";
import { reportName, type ReportSummary } from "../lib/group-statements";
import { groupReportPath } from "../lib/groups";
import { ledgerAudit, ledgerKeys } from "../lib/ledger";
import { statementDates } from "../lib/statements";

/** Saves the figures of now, for another person to publish. */
export function PrepareReportDialog({ group, days, onClose }: { group: string; days: { from: string; to: string }; onClose: () => void }) {
  const navigate = useNavigate(); const [prepare] = usePrepareGroupReportMutation();
  return <ConfirmActionDialog title="Save a version?" description={`The combined statements of ${statementDates(days.from, days.to)}, as they are now. Another person publishes them. A saved version never changes; a later change needs a new one.`} confirmLabel="Save version" busyLabel="Saving…" destructive={false} require={ledgerKeys.prepareGroupReport} onClose={onClose} onConfirm={async () => {
    const result = await prepare({ ...ledgerAudit.groupStatements, groupId: group, domainEntitiesFinanceLedgerPrepareFinanceGroupReportRequest: days }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Version saved. Another person can publish it"); if (typeof result.data === "string") void navigate(groupReportPath(result.data, group)); return null;
  }} />;
}

export function ReportDecisionDialog({ group, report, publishing, onClose }: { group: string; report: ReportSummary; publishing: boolean; onClose: () => void }) {
  const [publish] = usePublishGroupReportMutation(); const [reject] = useRejectGroupReportMutation(); const base = { ...ledgerAudit.groupStatements, groupId: group, id: report.id };
  if (publishing) return <ConfirmActionDialog title="Publish this version?" description={`${reportName(report)}. ORYX works the figures out again first and refuses when they changed since it was saved.`} confirmLabel="Publish" busyLabel="Publishing…" destructive={false} require={ledgerKeys.publishGroupReport} onClose={onClose} onConfirm={async () => {
    const result = await publish(base); if ("error" in result && result.error) return apiErrorMessage(result.error); toast.success("Published"); return null;
  }} />;
  return <ReasonDialog title="Reject this version?" description={`${reportName(report)}. It stays in the list as rejected, and a new one can be saved.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectGroupReport} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result && result.error) return apiErrorMessage(result.error); toast.success("Rejected"); return null;
  }} />;
}
