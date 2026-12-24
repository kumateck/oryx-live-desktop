import { useMemo, useState, type ReactNode } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { assetRuleSchema, ruleChanges, type AssetRule, type RuleRows, type RuleSet, type RuleValues } from "../lib/asset-rules";
import { ledgerDate } from "../lib/ledger";
import { Facts } from "./figures";
import { RequestStatus } from "./request-badges";
import { RequestDecision, type DecisionProps } from "./request-decision";

const column = dataTableColumns<AssetRule>();
interface HistoryQuery { currentData?: Parameters<typeof pageMeta>[0] & { data?: object[] | null }; isLoading: boolean; isFetching: boolean; error?: Parameters<typeof apiErrorMessage>[0]; refetch: () => void }
export interface RulesText { rows: (values: RuleValues) => RuleRows; usual: RuleValues | null }
export type RuleTable = ReturnType<typeof useServerTable>;

/** Every change of the rules: the old and the new value of what changed, who asked and who decided. */
export function RulesHistory({ table, query, text }: { table: RuleTable; query: HistoryQuery; text: RulesText }) {
  const me = useCurrentUser(); const parsed = useMemo(() => query.currentData ? assetRuleSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("fromDate", { header: "From", size: 100, cell: ({ row }) => ledgerDate(row.original.fromDate) }),
    column.accessor("values", { header: "What changed", size: 380, cell: ({ row }) => { const changes = ruleChanges(row.original, text.rows, text.usual); return <ul className="whitespace-normal break-words">{changes.length ? changes.map((item) => <li key={item.name}><span className="text-muted-foreground">{item.name}:</span> {item.before === null ? "" : <><s className="text-muted-foreground">{item.before}</s> </>}{item.value}</li>) : <li>Nothing</li>}</ul>; } }),
    column.accessor("reason", { header: "Reason", size: 180, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.reason ?? "–"}</div> }),
    column.accessor("createdBy", { header: "Asked and decided by", size: 170, cell: ({ row: { original: rule } }) => <div className="whitespace-normal">{rule.createdBy ?? "–"}<div className="text-xs text-muted-foreground">{ledgerDate(rule.createdAt)}{rule.decidedBy ? ` · ${rule.decidedBy}` : ""}</div></div> }),
    column.accessor("status", { header: "Status", size: 140, cell: ({ row: { original: rule } }) => <RequestStatus status={rule.status} reason={rule.decisionReason} mine={rule.createdById === me?.id} /> }),
  ]), [text, me]);
  return <ServerDataTable label="Changes of the rules" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The changes could not be read." : null} emptyTitle="Nothing has changed yet" />;
}

type Decide = Pick<DecisionProps, "approveKey" | "rejectKey"> & { name: string; approve: (id: string) => ReturnType<DecisionProps["approve"]>; reject: (id: string, reason: string) => ReturnType<DecisionProps["reject"]> };
/** The rules that count today, those that start later and those that wait for another person. */
export function RulesNow({ set, text, decide, children }: { set: RuleSet; text: RulesText; decide: Decide; children?: ReactNode }) {
  const me = useCurrentUser(); const [approving, setApproving] = useState<boolean | null>(null); const waits = set.waiting; const mine = waits?.createdById === me?.id;
  const usual = !set.inUse && text.usual ? text.usual : null;
  return <><div className="grid items-start gap-3 lg:grid-cols-2">
    {set.inUse ? <Facts label={`In use since ${ledgerDate(set.inUse.fromDate)}`} rows={text.rows(set.inUse.values)} /> : usual ? <Facts label="In use, as ORYX starts" rows={text.rows(usual)} /> : null}
    {set.next ? <Facts label={`From ${ledgerDate(set.next.fromDate)}`} rows={text.rows(set.next.values)} /> : null}
    {waits ? <div className="space-y-2"><Facts label={`Waiting for approval, from ${ledgerDate(waits.fromDate)}`} rows={[...text.rows(waits.values), ["Asked by", waits.createdBy], ["Reason", waits.reason]]} />
      <div className="flex flex-wrap items-center gap-2">{mine ? <p className="text-sm text-muted-foreground">Another person must approve it.</p> : <PermissionGuard require={decide.approveKey}><Button size="sm" onClick={() => setApproving(true)}><ThumbsUp />Approve</Button></PermissionGuard>}
        <PermissionGuard require={decide.rejectKey}><Button size="sm" variant="outline" onClick={() => setApproving(false)}><ThumbsDown />{mine ? "Withdraw" : "Reject"}</Button></PermissionGuard></div></div> : null}
  </div>{children}
  {waits && approving !== null ? <RequestDecision title={decide.name} detail={`The rules count from ${ledgerDate(waits.fromDate)}, or from today if that day has passed and others count now. What exists keeps its own terms.`} posts={false} approving={approving} approveKey={decide.approveKey} rejectKey={decide.rejectKey} approve={() => decide.approve(waits.id)} reject={(reason) => decide.reject(waits.id, reason)} onClose={() => setApproving(null)} /> : null}</>;
}
