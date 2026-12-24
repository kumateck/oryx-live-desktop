import { useMemo, useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { Link } from "react-router";
import { TableMenu } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useApproveAssetChangeMutation, useAssetChangesQuery, useRejectAssetChangeMutation } from "../api/ledger-api";
import { assetPath, changeLabel, changeSchema, requestStatus, type AssetChange } from "../lib/assets";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { ChangeText, changeWords } from "./asset-change-text";
import { EntryLink } from "./figures";
import { RequestStatus } from "./request-badges";
import { RequestDecision } from "./request-decision";

const column = dataTableColumns<AssetChange>();

/** Approves or rejects one request about an asset. */
export function AssetDecision({ company, change, approving, onClose }: { company: LedgerCompany; change: AssetChange; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveAssetChangeMutation(); const [reject] = useRejectAssetChangeMutation(); const base = { ...ledgerAudit.assets, companyId: company.id, id: change.id };
  return <RequestDecision title={`${changeLabel(change.kind)}, ${change.assetNumber} ${change.assetName}`} detail={[`On ${ledgerDate(change.date)}`, ...changeWords(change, company)].join(". ").concat(".")} approving={approving} approveKey={ledgerKeys.approveAssetChange} rejectKey={ledgerKeys.rejectAssetChange}
    approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={onClose} />;
}

/** Every request about an asset, the newest first. */
export function AssetRequests({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const table = useServerTable({ pageSize: 20, resetKey: company.id });
  const [deciding, setDeciding] = useState<{ change: AssetChange; approving: boolean } | null>(null);
  const query = useAssetChangesQuery({ ...ledgerAudit.assets, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? changeSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Date", size: 90, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor("assetNumber", { header: "Asset", size: 165, cell: ({ row: { original: change } }) => <div className="whitespace-normal break-words"><Link className="underline" to={assetPath(change.assetId, company.id)}>{change.assetNumber}</Link> {change.assetName}</div> }),
    column.accessor("kind", { header: "Request", size: 310, cell: ({ row }) => <ChangeText change={row.original} company={company} /> }),
    column.accessor("createdBy", { header: "Asked by", size: 115, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.createdBy ?? "–"}</div> }),
    column.accessor("status", { header: "Status", size: 155, cell: ({ row: { original: change } }) => <div><RequestStatus status={change.status} reason={change.decisionReason} mine={change.createdById === me?.id} />{change.entry ? <div className="text-xs"><EntryLink id={change.entry.id} number={change.entry.number} company={company.id} /></div> : null}</div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: change } }) => change.status === requestStatus.waiting ? <TableMenu label={`Actions for ${changeLabel(change.kind)} ${change.assetNumber}`} items={[
      change.createdById !== me?.id && { id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveAssetChange, onSelect: () => setDeciding({ change, approving: true }) },
      { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectAssetChange, onSelect: () => setDeciding({ change, approving: false }) }]} /> : null }),
  ]), [company, me?.id]);
  return <><ServerDataTable label="Requests about assets" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The requests could not be read." : null} emptyTitle="No requests yet" />
    {deciding ? <AssetDecision company={company} change={deciding.change} approving={deciding.approving} onClose={() => setDeciding(null)} /> : null}</>;
}
