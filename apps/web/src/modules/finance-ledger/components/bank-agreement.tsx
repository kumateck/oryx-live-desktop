import { useMemo, useState } from "react";
import { FileCheck2, FileText, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { formatMoney } from "@/shared/procurement/price";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useApproveBankAgreementMutation, useBankAgreementsQuery, useBankReportQuery, usePrepareBankAgreementMutation, useRejectBankAgreementMutation, useReopenBankAgreementMutation } from "../api/bank-api";
import { agreementLabel, agreementSchema, agreementStatus, bankReportSchema, type BankAccount, type BankAgreement } from "../lib/bank";
import { dateText, decision, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { BankReportView, KeptReportDialog } from "./bank-report";
import { ProblemNote, StatusBadge } from "./ledger-frame";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";

const column = dataTableColumns<BankAgreement>();
type Step = { step: "approve" | "reject" | "reopen" | "report"; record: BankAgreement };
const badge = (status: number) => status === agreementStatus.approved ? decision.approved : status === agreementStatus.rejected ? decision.rejected : decision.waiting;

function StepDialog({ company, account, step: { step, record }, onClose }: { company: LedgerCompany; account: BankAccount; step: Step; onClose: () => void }) {
  const [approve] = useApproveBankAgreementMutation(); const [reject] = useRejectBankAgreementMutation(); const [reopen] = useReopenBankAgreementMutation(); const base = { ...ledgerAudit.bank, companyId: company.id, id: record.id }; const day = ledgerDate(record.asOf);
  if (step === "report") return <KeptReportDialog company={company} record={record} onClose={onClose} />;
  if (step === "approve") return <ConfirmActionDialog title={`Agree ${account.name} at ${day}?`} description={`The bank shows ${formatMoney(record.statementBalance, account.currency.symbol)} and the books ${formatMoney(record.ledgerBalance, account.currency.symbol)}. Open the report first to see every difference. New bank lines up to this day are refused afterwards.`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveBank} onClose={onClose}
    onConfirm={async () => { const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error); toast.success("Agreed with the bank"); return null; }} />;
  if (step === "reject") return <ReasonDialog title={`Reject the agreement of ${day}?`} description="It can be prepared again." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectBank} onClose={onClose}
    onConfirm={async (reason) => { const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Rejected"); return null; }} />;
  return <ReasonDialog title={`Open ${day} again?`} description="What was agreed stays on record, but the account must be agreed again for that day." label="Reason" confirmLabel="Open again" busyLabel="Opening…" maxLength={500} require={ledgerKeys.reopenBank} onClose={onClose}
    onConfirm={async (reason) => { const result = await reopen({ ...base, domainEntitiesFinanceLedgerFinanceReasonRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Opened again"); return null; }} />;
}

function Agreements({ company, account }: { company: LedgerCompany; account: BankAccount }) {
  const me = useCurrentUser(); const [step, setStep] = useState<Step | null>(null); const table = useServerTable({ pageSize: 10 });
  const query = useBankAgreementsQuery({ ...ledgerAudit.bank, companyId: company.id, id: account.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const newest = useMemo(() => { const read = agreementSchema.array().safeParse(query.currentData?.data ?? []); return read.success ? read.data.find((record) => record.status === agreementStatus.approved)?.id : undefined; }, [query.currentData]);
  const columns = useMemo(() => column.columns([
    column.accessor("asOf", { header: "Day", size: 110, cell: ({ row }) => ledgerDate(row.original.asOf) }),
    column.accessor("statementBalance", { header: rightHead("At the bank"), size: 130, cell: ({ row }) => rightCell(formatMoney(row.original.statementBalance, account.currency.symbol)) }),
    column.accessor("ledgerBalance", { header: rightHead("In the books"), size: 130, cell: ({ row }) => rightCell(formatMoney(row.original.ledgerBalance, account.currency.symbol)) }),
    column.accessor("createdAt", { header: "Prepared by", size: 180, cell: ({ row: { original: record } }) => twoLines(record.createdBy ?? "–", <>{formatDateTime(record.createdAt)}{record.note ? <div>{record.note}</div> : null}</>) }),
    column.accessor("status", { header: "Status", size: 270, cell: ({ row: { original: record } }) => <div className="whitespace-normal break-words"><StatusBadge status={badge(record.status)} label={agreementLabel(record.status)} /><div className="text-xs text-muted-foreground">{record.decidedBy ? <div>{record.decidedBy}{record.decidedAt ? `, ${formatDateTime(record.decidedAt)}` : ""}{record.decisionReason ? `: ${record.decisionReason}` : ""}</div> : record.createdById === me?.id ? <div>Another person must approve it</div> : null}{record.reopenReason ? <div>{record.reopenReason}</div> : null}{record.ledgerChanged ? <div className="text-destructive">The books of that day changed since</div> : null}</div></div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: record } }) => <TableMenu label={`Actions for ${ledgerDate(record.asOf)}, ${agreementLabel(record.status).toLowerCase()}`} items={[
      { id: "report", label: "Show the report", icon: FileText, require: ledgerKeys.viewBank, onSelect: () => setStep({ step: "report", record }) },
      ...(record.status === agreementStatus.waiting ? [...(record.createdById === me?.id ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveBank, onSelect: () => setStep({ step: "approve" as const, record }) }]), { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectBank, onSelect: () => setStep({ step: "reject" as const, record }) }] : []),
      ...(record.id === newest ? [{ id: "reopen", label: "Open again", icon: Undo2, destructive: true, require: ledgerKeys.reopenBank, onSelect: () => setStep({ step: "reopen" as const, record }) }] : []),
    ]} /> }),
  ]), [account.currency.symbol, me?.id, newest]);
  return <><h2 className="text-lg font-semibold">Agreed so far</h2><PagedTable label="Agreements" query={query} schema={agreementSchema} table={table} columns={columns} unread="The agreements could not be read." empty="Not agreed with the bank yet" />
    {step ? <StepDialog company={company} account={account} step={step} onClose={() => setStep(null)} /> : null}</>;
}

/** Compares the bank and the books on one day, names every difference, and lets a second person sign it. */
export function BankAgreementView({ company, account }: { company: LedgerCompany; account: BankAccount }) {
  const [asOf, setAsOf] = useState(() => dateText(new Date())); const [asking, setAsking] = useState(false); const [prepare] = usePrepareBankAgreementMutation(); const base = { ...ledgerAudit.bank, companyId: company.id, id: account.id };
  const query = useBankReportQuery({ ...base, asOf }, { refetchOnMountOrArgChange: true }); const parsed = useMemo(() => query.currentData ? bankReportSchema.safeParse(query.currentData) : null, [query.currentData]); const report = parsed?.success ? parsed.data : null;
  return <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
    <div className="flex flex-wrap items-end justify-between gap-3"><div className="w-44 space-y-1 text-sm"><span aria-hidden="true">At the end of</span><DatePicker id="agree-as-of" label="At the end of" value={new Date(`${asOf}T00:00:00`)} maxDate={new Date()} onChange={(day) => { if (day) setAsOf(dateText(day)); }} /></div>
      {report && !report.blocked ? <PermissionGuard require={ledgerKeys.prepareBank}><Button size="sm" onClick={() => setAsking(true)}><FileCheck2 />Send for approval</Button></PermissionGuard> : null}</div>
    {query.isLoading || (query.isFetching && !query.currentData) ? <PageSkeleton label="Loading the report" /> : query.error || !report ? <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The report could not be read."} onRetry={() => void query.refetch()} /> : <BankReportView report={report} />}
    <Agreements company={company} account={account} />
    {asking && report ? <ConfirmActionDialog title={`Send ${ledgerDate(asOf)} for approval?`} description={`The bank shows ${formatMoney(report.statementBalance, account.currency.symbol)} and the books ${formatMoney(report.ledgerBalance, account.currency.symbol)}. Another person checks and approves it.`} confirmLabel="Send for approval" busyLabel="Sending…" destructive={false} require={ledgerKeys.prepareBank} onClose={() => setAsking(false)}
      onConfirm={async () => { const result = await prepare({ ...base, domainEntitiesFinanceLedgerPrepareFinanceBankReconciliationRequest: { asOf } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Sent for approval"); return null; }} /> : null}
  </div>;
}
