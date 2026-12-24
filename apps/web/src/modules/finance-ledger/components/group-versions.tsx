import { useMemo, useState } from "react";
import { BookCheck, ThumbsDown } from "lucide-react";
import { useNavigate } from "react-router";
import { TableMenu } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { useGroupReportsQuery } from "../api/group-api";
import { useRead } from "../hooks/use-read";
import { reportName, reportStatusLabel, reportSummarySchema, type ReportSummary } from "../lib/group-statements";
import { groupReportPath, type FinanceGroup } from "../lib/groups";
import { decision, ledgerAudit, ledgerDate, ledgerKeys } from "../lib/ledger";
import { statementDates } from "../lib/statements";
import { ReportDecisionDialog } from "./group-report-dialogs";
import { StatusBadge } from "./ledger-frame";
import { twoLines } from "./paged-table";

const column = dataTableColumns<ReportSummary>();

/** The versions that were saved, the published ones among them. */
export function GroupVersions({ group }: { group: FinanceGroup }) {
  const me = useCurrentUser(); const navigate = useNavigate(); const [deciding, setDeciding] = useState<{ report: ReportSummary; publishing: boolean } | null>(null);
  const query = useGroupReportsQuery({ ...ledgerAudit.groupStatements, groupId: group.id }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, reportSummarySchema.array(), "The versions could not be read.");
  const columns = useMemo(() => column.columns([
    column.accessor("to", { header: "Days", size: 230, cell: ({ row }) => statementDates(row.original.from, row.original.to) }), column.accessor("version", { header: "Version", size: 80 }),
    column.accessor((item) => item.createdBy ?? "", { id: "by", header: "Saved by", size: 180, cell: ({ row: { original: item } }) => twoLines(item.createdBy ?? "–", ledgerDate(item.createdAt)) }),
    column.accessor("status", { header: "Status", size: 230, cell: ({ row: { original: item } }) => <div className="whitespace-normal break-words"><StatusBadge status={item.status} label={reportStatusLabel(item.status)} /><div className="text-xs text-muted-foreground">{item.status === decision.waiting ? item.createdById === me?.id ? "Another person must publish it" : null : [item.decidedBy, item.decisionReason].filter(Boolean).join(": ")}</div></div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => item.status === decision.waiting ? <TableMenu label={`Actions for ${reportName(item)}`} items={[...(item.createdById === me?.id ? [] : [{ id: "publish", label: "Publish", icon: BookCheck, require: ledgerKeys.publishGroupReport, onSelect: () => setDeciding({ report: item, publishing: true }) }]),
      { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectGroupReport, onSelect: () => setDeciding({ report: item, publishing: false }) }]} /> : null }),
  ]), [me?.id]);
  return <><ClientDataTable label="Saved versions" columns={columns} rows={data ?? []} getRowId={(row) => row.id} loading={query.isLoading} error={problem} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(groupReportPath(row.id, group.id))} emptyTitle="No versions yet" emptyDescription="Save the figures of a finished month, and another person publishes them." />
    {deciding ? <ReportDecisionDialog group={group.id} report={deciding.report} publishing={deciding.publishing} onClose={() => setDeciding(null)} /> : null}</>;
}
