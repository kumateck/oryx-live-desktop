import { useMemo, useState } from "react";
import { CircleStop, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ReasonDialog, TableMenu } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { formatDateTime } from "@/shared/format/dates";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveCreditLimitMutation, useApproveCreditReleaseMutation, useCreditChecksQuery, useCreditLimitsQuery, useCreditReleasesQuery, useEndCreditReleaseMutation, useRejectCreditLimitMutation, useRejectCreditReleaseMutation } from "../api/credit-api";
import { creditCheckSchema, creditLimitSchema, creditReleaseSchema, outcomeLabel, type CreditCheck, type CreditLimit, type CreditRelease } from "../lib/credit";
import { decision, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { AskedState, refusal } from "./credit-form";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { RequestDecision } from "./request-decision";
import { decisionItems, type Step } from "./setup-decision";

const limits = dataTableColumns<CreditLimit>(); const releases = dataTableColumns<CreditRelease>(); const checks = dataTableColumns<CreditCheck>();
const limitText = (row: CreditLimit) => row.amount === null ? "No limit" : formatMoney(row.amount, row.currency.symbol);

/** Every limit asked for, with who asked and who decided. */
export function LimitsTable({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser()?.id; const table = useServerTable({ pageSize: 20, resetKey: company.id }); const [deciding, setDeciding] = useState<{ row: CreditLimit; step: Step } | null>(null);
  const [approve] = useApproveCreditLimitMutation(); const [reject] = useRejectCreditLimitMutation();
  const query = useCreditLimitsQuery({ ...ledgerAudit.credit, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => limits.columns([
    limits.accessor("customer", { header: "Customer", size: 195, cell: ({ row }) => twoLines(<span className="font-medium">{row.original.customer}</span>) }),
    limits.accessor("fromDate", { header: "First day", size: 100, cell: ({ row }) => ledgerDate(row.original.fromDate) }),
    limits.accessor((row) => row.amount ?? 0, { id: "amount", header: rightHead("Limit"), size: 125, cell: ({ row }) => rightCell(limitText(row.original)) }),
    limits.accessor("reason", { header: "Reason", size: 230, cell: ({ row }) => twoLines(row.original.reason) }),
    limits.accessor("status", { header: "Status", size: 180, cell: ({ row: { original: row } }) => <AskedState row={row} me={me} now={{ label: row.inUse ? "In use" : "Approved", quiet: !row.inUse }} /> }),
    limits.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for the limit of ${row.customer}`} items={decisionItems(row, me, { approve: ledgerKeys.approveLimit, reject: ledgerKeys.rejectLimit }, (step) => setDeciding({ row, step }))} /> }),
  ]), [me]);
  const base = { ...ledgerAudit.credit, companyId: company.id, id: deciding?.row.id ?? "" };
  return <><PagedTable label="Credit limits" query={query} schema={creditLimitSchema} table={table} columns={columns} unread="The limits could not be read." empty="No limits yet" />
    {deciding ? <RequestDecision title={`${limitText(deciding.row)} for ${deciding.row.customer}`} detail={`It counts from ${ledgerDate(deciding.row.fromDate)}. Reason: ${deciding.row.reason}`} posts={false} approving={deciding.step === "approve"} approveKey={ledgerKeys.approveLimit} rejectKey={ledgerKeys.rejectLimit}
      approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={() => setDeciding(null)} /> : null}</>;
}

type ReleaseStep = Step | "end";
/** Who may get goods while on hold, until when and why. */
export function ReleasesTable({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser()?.id; const table = useServerTable({ pageSize: 20, resetKey: company.id }); const [acting, setActing] = useState<{ row: CreditRelease; step: ReleaseStep } | null>(null);
  const [approve] = useApproveCreditReleaseMutation(); const [reject] = useRejectCreditReleaseMutation(); const [end] = useEndCreditReleaseMutation();
  const query = useCreditReleasesQuery({ ...ledgerAudit.credit, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => releases.columns([
    releases.accessor("customer", { header: "Customer", size: 190, cell: ({ row }) => twoLines(<span className="font-medium">{row.original.customer}</span>) }),
    releases.accessor("untilDate", { header: "Last day", size: 100, cell: ({ row }) => ledgerDate(row.original.untilDate) }),
    releases.accessor((row) => row.upTo ?? 0, { id: "upTo", header: rightHead("Up to"), size: 125, cell: ({ row: { original: row } }) => rightCell(row.upTo === null ? "Any amount" : formatMoney(row.upTo, row.currency?.symbol ?? null)) }),
    releases.accessor("reason", { header: "Reason", size: 225, cell: ({ row }) => twoLines(row.original.reason) }),
    releases.accessor("status", { header: "Status", size: 190, cell: ({ row: { original: row } }) => <AskedState row={row} me={row.ownMayApprove ? undefined : me} now={row.endedAt ? { label: "Ended", quiet: true, note: `${row.endedBy ?? "–"}: ${row.endReason ?? ""}` } : { label: row.inUse ? "In use" : "Over", quiet: !row.inUse }} /> }),
    releases.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for the release of ${row.customer}`} items={[
      ...(row.status === decision.waiting && (row.ownMayApprove || row.createdById !== me) ? [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveRelease, onSelect: () => setActing({ row, step: "approve" }) }] : []),
      ...(row.status === decision.waiting ? [{ id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectRelease, onSelect: () => setActing({ row, step: "reject" }) }] : []),
      ...(row.inUse ? [{ id: "end", label: "End it now", icon: CircleStop, destructive: true, require: ledgerKeys.endRelease, onSelect: () => setActing({ row, step: "end" }) }] : []),
    ]} /> }),
  ]), [me]);
  const base = { ...ledgerAudit.credit, companyId: company.id, id: acting?.row.id ?? "" }; const close = () => setActing(null);
  return <><PagedTable label="Releases" query={query} schema={creditReleaseSchema} table={table} columns={columns} unread="The releases could not be read." empty="No releases yet" />
    {acting && acting.step !== "end" ? <RequestDecision title={`release of ${acting.row.customer}`} detail={`Goods may leave until ${ledgerDate(acting.row.untilDate)}. Reason: ${acting.row.reason}`} posts={false} approving={acting.step === "approve"} approveKey={ledgerKeys.approveRelease} rejectKey={ledgerKeys.rejectRelease}
      approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={close} /> : null}
    {acting?.step === "end" ? <ReasonDialog title={`End the release of ${acting.row.customer}?`} description="The customer is on hold again at once, when the rule says so." label="Reason" confirmLabel="End the release" busyLabel="Ending…" maxLength={500} require={ledgerKeys.endRelease} onClose={close}
      onConfirm={async (reason) => { const refused = refusal(await end({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })); if (!refused) toast.success("Release ended"); return refused; }} /> : null}</>;
}

/** Goods that left or were stopped while the customer was on hold. */
export function ChecksTable({ company }: { company: LedgerCompany }) {
  const table = useServerTable({ pageSize: 20, resetKey: company.id });
  const query = useCreditChecksQuery({ ...ledgerAudit.credit, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => checks.columns([
    checks.accessor("checkedAt", { header: "When", size: 150, cell: ({ row }) => formatDateTime(row.original.checkedAt) }),
    checks.accessor("customer", { header: "Customer", size: 190, cell: ({ row }) => twoLines(<span className="font-medium">{row.original.customer}</span>, row.original.document) }),
    checks.accessor("outcome", { header: "What happened", size: 160, cell: ({ row }) => <Badge variant={row.original.outcome === 1 ? "destructive" : "secondary"}>{outcomeLabel(row.original.outcome)}</Badge> }),
    checks.accessor((row) => row.detail ?? "", { id: "detail", header: "Why", size: 380, cell: ({ row }) => twoLines(row.original.detail ?? "–") }),
  ]), []);
  return <PagedTable label="Deliveries checked" query={query} schema={creditCheckSchema} table={table} columns={columns} unread="The deliveries could not be read." empty="No delivery was checked for a customer on hold" />;
}
