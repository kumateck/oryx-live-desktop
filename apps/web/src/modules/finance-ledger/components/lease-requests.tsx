import { useMemo, useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { Link } from "react-router";
import { TableMenu } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useApproveLeaseChangeMutation, useLeaseChangesQuery, useRejectLeaseChangeMutation } from "../api/ledger-api";
import { percentText, requestStatus } from "../lib/assets";
import { leaseChangeLabel, leaseChangeSchema, leasePath, type LeaseChange } from "../lib/leases";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { EntryLink } from "./figures";
import { RequestStatus } from "./request-badges";
import { RequestDecision } from "./request-decision";

const column = dataTableColumns<LeaseChange>();

/** What a request about a lease asks for, in words. */
export function leaseChangeWords(change: LeaseChange): string[] {
  const symbol = change.currency.symbol;
  if (change.kind !== 1) return change.amount || change.kind === 0 ? [`${change.kind === 0 ? "Paid" : "Paid for ending it"}: ${statementAmount(change.amount, symbol)}`] : ["Nothing paid for ending it"];
  const total = change.payments.reduce((sum, item) => sum + item.amount, 0);
  return [`${change.payments.length} ${change.payments.length === 1 ? "payment" : "payments"}, together ${statementAmount(total, symbol)}`, change.yearRate === null ? null : `Interest ${percentText(change.yearRate)} a year`, change.endsOn ? `Until ${ledgerDate(change.endsOn)}` : null, change.givenBack ? `${percentText(change.givenBack)} given back` : null].filter((item): item is string => item !== null);
}
export function LeaseChangeText({ change }: { change: LeaseChange }) {
  return <div className="min-w-0 whitespace-normal break-words"><div className="font-medium">{leaseChangeLabel(change.kind)}</div><div className="text-xs">{leaseChangeWords(change).join(" · ")}</div><div className="text-xs text-muted-foreground">{change.reason}</div></div>;
}

export function LeaseChangeDecision({ company, change, approving, onClose }: { company: LedgerCompany; change: LeaseChange; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveLeaseChangeMutation(); const [reject] = useRejectLeaseChangeMutation(); const base = { ...ledgerAudit.leases, companyId: company.id, id: change.id };
  return <RequestDecision title={`${leaseChangeLabel(change.kind)}, ${change.leaseNumber} ${change.leaseName}`} detail={`${[`On ${ledgerDate(change.date)}`, ...leaseChangeWords(change)].join(". ")}.`} approving={approving} approveKey={ledgerKeys.approveLeaseChange} rejectKey={ledgerKeys.rejectLeaseChange} approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={onClose} />;
}

/** Every payment and change of every lease, the newest first. */
export function LeaseRequests({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const table = useServerTable({ pageSize: 20, resetKey: company.id }); const [deciding, setDeciding] = useState<{ change: LeaseChange; approving: boolean } | null>(null);
  const query = useLeaseChangesQuery({ ...ledgerAudit.leases, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? leaseChangeSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]); const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([column.accessor("date", { header: "Date", size: 95, cell: ({ row }) => ledgerDate(row.original.date) }), column.accessor("leaseNumber", { header: "Lease", size: 190, cell: ({ row: { original: change } }) => <div className="whitespace-normal break-words"><Link className="underline" to={leasePath(change.leaseId, company.id)}>{change.leaseNumber}</Link> {change.leaseName}</div> }),
    column.accessor("kind", { header: "Request", size: 320, cell: ({ row }) => <LeaseChangeText change={row.original} /> }), column.accessor("createdBy", { header: "Asked by", size: 120, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.createdBy ?? "–"}</div> }),
    column.accessor("status", { header: "Status", size: 160, cell: ({ row: { original: change } }) => <div><RequestStatus status={change.status} reason={change.decisionReason} mine={change.createdById === me?.id} />{change.entry ? <div className="text-xs"><EntryLink id={change.entry.id} number={change.entry.number} company={company.id} /></div> : null}</div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: change } }) => change.status === requestStatus.waiting ? <TableMenu label={`Actions for ${leaseChangeLabel(change.kind)} ${change.leaseNumber}`} items={[change.createdById !== me?.id && { id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveLeaseChange, onSelect: () => setDeciding({ change, approving: true }) }, { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectLeaseChange, onSelect: () => setDeciding({ change, approving: false }) }]} /> : null })]), [company.id, me?.id]);
  return <><ServerDataTable label="Payments and changes" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The requests could not be read." : null} emptyTitle="No payments or changes yet" />
    {deciding ? <LeaseChangeDecision company={company} change={deciding.change} approving={deciding.approving} onClose={() => setDeciding(null)} /> : null}</>;
}
