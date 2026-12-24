import { useMemo, useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveFundingPaymentMutation, useFundingPaymentsQuery, useRejectFundingPaymentMutation } from "../api/ledger-api";
import { fundingPath, fundingPaymentSchema, partName, paymentLabel, registerOf, type FundingPayment } from "../lib/funding";
import { decision, ledgerAudit, ledgerDate, ledgerKeys as k, rateStatusLabel, type LedgerCompany } from "../lib/ledger";
import { Muted } from "./funding-parts";
import { LedgerFrame, StatusBadge } from "./ledger-frame";

const column = dataTableColumns<FundingPayment>();
const views = [{ view: "waiting", label: "Awaiting approval", status: decision.waiting }, { view: "approved", label: "Approved", status: decision.approved }, { view: "rejected", label: "Rejected", status: decision.rejected }] as const;
const title = (item: FundingPayment) => `${paymentLabel(item.kind).toLowerCase()} for ${item.for}`;

function Decision({ company, payment, approving, onClose }: { company: LedgerCompany; payment: FundingPayment; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveFundingPaymentMutation(); const [reject] = useRejectFundingPaymentMutation(); const base = { ...ledgerAudit.fundingPayments, companyId: company.id, id: payment.id };
  const about = `${paymentLabel(payment.kind)} for ${payment.for}: ${formatMoney(payment.amount, payment.currency)} on ${ledgerDate(payment.date)}, bank advice ${payment.reference ?? "–"}.`;
  if (approving) return <ConfirmActionDialog title="Approve and post it?" description={`${about} Compare it with the bank's advice first.`} confirmLabel="Approve and post" busyLabel="Posting…" destructive={false} require={k.approveFundingPayment} onClose={onClose} onConfirm={async () => { const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error); toast.success("Posted"); return null; }} />;
  return <ReasonDialog title="Reject it?" description={`${about} Nothing is posted.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={k.rejectFundingPayment} onClose={onClose} onConfirm={async (reason) => { const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Rejected"); return null; }} />;
}

function Payments({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const [params, setParams] = useSearchParams(); const current = views.find((item) => item.view === params.get("view")) ?? views[0]; const [deciding, setDeciding] = useState<{ payment: FundingPayment; approving: boolean } | null>(null);
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${current.view}` });
  const query = useFundingPaymentsQuery({ ...ledgerAudit.fundingPayments, companyId: company.id, status: current.status, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? fundingPaymentSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Date", size: 112, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor("for", { header: "What for", size: 180, cell: ({ row: { original: item } }) => { const register = registerOf(item.fundingKind); return <div className="whitespace-normal break-words"><div>{item.fundingId ? <PermissionGuard require={register.keys.view} fallback={item.for}><Link className="underline" to={fundingPath(register, item.fundingId, company.id)}>{item.for}</Link></PermissionGuard> : item.for}</div><Muted>{paymentLabel(item.kind)}{item.bank ? ` · ${item.bank}` : ""}</Muted></div>; } }),
    column.accessor("amount", { header: () => <div className="text-right">Amount</div>, size: 215, cell: ({ row: { original: item } }) => <div className="text-right tabular-nums"><div>{formatMoney(item.amount, item.currency)}</div>{item.parts.length > 1 ? <Muted>{item.parts.map((part) => `${partName(part.name)} ${formatMoney(part.amount)}`).join(", ")}</Muted> : null}{item.bankAmount !== null ? <Muted>{formatMoney(item.bankAmount, item.bankCurrency)} on the account</Muted> : null}</div> }),
    column.accessor((row) => row.reference ?? "", { id: "reference", header: "Bank advice", size: 130, cell: ({ row: { original: item } }) => <div className="whitespace-normal break-words">{item.reference}{item.note ? <Muted>{item.note}</Muted> : null}</div> }),
    column.accessor("status", { header: "Status", size: 185, cell: ({ row: { original: item } }) => <div className="whitespace-normal"><StatusBadge status={item.status} label={rateStatusLabel(item.status)} /><Muted>{item.status === decision.waiting ? item.createdById === me?.id ? "Another person must approve it" : `Entered by ${item.createdBy ?? "–"}` : [item.decidedBy, item.decisionReason].filter(Boolean).join(": ")}</Muted></div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => item.status === decision.waiting ? <TableMenu label={`Actions for ${title(item)}`} items={[
      item.createdById !== me?.id && { id: "approve", label: "Approve and post", icon: ThumbsUp, require: k.approveFundingPayment, onSelect: () => setDeciding({ payment: item, approving: true }) },
      { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: k.rejectFundingPayment, onSelect: () => setDeciding({ payment: item, approving: false }) }]} /> : null }),
  ]), [company.id, me?.id]);
  return <><div role="group" aria-label="Status" className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.view} size="sm" variant={item === current ? "default" : "outline"} aria-pressed={item === current} onClick={() => setParams({ company: company.id, ...(item === views[0] ? {} : { view: item.view }) }, { replace: true })}>{item.label}</Button>)}</div>
    <ServerDataTable label="Bank payments" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The bank payments could not be read." : null} emptyTitle={current === views[0] ? "Nothing waits for approval" : "Nothing here"} />
    {deciding ? <Decision company={company} payment={deciding.payment} approving={deciding.approving} onClose={() => setDeciding(null)} /> : null}</>;
}

/** What banks took for loans and trade credit, until a second person agrees. */
export function FundingPaymentsPage() {
  return <LedgerFrame title="Bank payments to approve" description="Repayments, fees, deposits, papers and called guarantees that one person entered from the bank's advice. Another person approves each before it is posted.">{(company) => <Payments key={company.id} company={company} />}</LedgerFrame>;
}
