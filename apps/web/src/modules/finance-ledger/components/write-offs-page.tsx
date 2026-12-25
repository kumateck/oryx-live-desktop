import { useMemo, useState } from "react";
import { FileText, Undo2 } from "lucide-react";
import { useNavigate } from "react-router";
import { TableMenu } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveRecoveryMutation, useApproveWriteOffMutation, useRecoveriesQuery, useRejectRecoveryMutation, useRejectWriteOffMutation, useWriteOffsQuery } from "../api/credit-api";
import { entriesAccess } from "../lib/access";
import { recoverySchema, writeOffSchema, type Recovery, type WriteOff } from "../lib/credit";
import { decision, entryPath, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { BookTabs } from "./book-tabs";
import { AskedState, postedNow, sentence } from "./credit-form";
import { LedgerFrame } from "./ledger-frame";
import { RecoveryDialog } from "./loss-dialogs";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { RequestDecision } from "./request-decision";
import { decisionItems, type Step } from "./setup-decision";

const column = dataTableColumns<WriteOff>(); const backColumn = dataTableColumns<Recovery>();

function WriteOffs({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser()?.id; const navigate = useNavigate(); const table = useServerTable({ pageSize: 20, resetKey: company.id }); const [acting, setActing] = useState<{ row: WriteOff; step: Step | "recover" } | null>(null); const [approve] = useApproveWriteOffMutation(); const [reject] = useRejectWriteOffMutation();
  const query = useWriteOffsQuery({ ...ledgerAudit.losses, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Day", size: 100, cell: ({ row }) => ledgerDate(row.original.date) }), column.accessor("customer", { header: "Invoice", size: 190, cell: ({ row: { original: row } }) => twoLines(<span className="font-medium">{row.document}</span>, row.customer) }),
    column.accessor("amount", { header: rightHead("Written off"), size: 130, cell: ({ row: { original: row } }) => rightCell(twoLines(formatMoney(row.amount, row.currency.symbol), row.recovered > 0 ? `${formatMoney(row.recovered, row.currency.symbol)} came back` : null)) }), column.accessor("reason", { header: "Reason", size: 220, cell: ({ row }) => twoLines(row.original.reason) }),
    column.accessor("status", { header: "Status", size: 190, cell: ({ row: { original: row } }) => <AskedState row={row} me={me} now={postedNow(row)} /> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for ${row.document}`} items={[...decisionItems(row, me, { approve: ledgerKeys.approveWriteOff, reject: ledgerKeys.rejectWriteOff }, (step) => setActing({ row, step })),
      ...(row.status === decision.approved && row.recovered < row.amount ? [{ id: "recover", label: "The customer pays after all", icon: Undo2, require: ledgerKeys.createRecovery, onSelect: () => setActing({ row, step: "recover" }) }] : []), ...(row.entry ? [{ id: "entry", label: "Open the entry", icon: FileText, require: entriesAccess, onSelect: () => { if (row.entry) void navigate(entryPath(row.entry.id, company.id)); } }] : [])]} /> }),
  ]), [company.id, me, navigate]);
  const base = { ...ledgerAudit.losses, companyId: company.id, id: acting?.row.id ?? "" };
  return <><PagedTable label="Write-offs" query={query} schema={writeOffSchema} table={table} columns={columns} unread="The write-offs could not be read." empty="Nothing is written off. Ask for it from an invoice under Open Items." />
    {acting?.step === "recover" ? <RecoveryDialog company={company} row={acting.row} onClose={() => setActing(null)} /> : null}
    {acting && acting.step !== "recover" ? <RequestDecision title={`write off ${formatMoney(acting.row.amount, acting.row.currency.symbol)} of ${acting.row.document}`} detail={`${acting.row.customer} will not pay it: ${sentence(acting.row.reason)}`} approving={acting.step === "approve"} approveKey={ledgerKeys.approveWriteOff} rejectKey={ledgerKeys.rejectWriteOff}
      approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={() => setActing(null)} /> : null}</>;
}

function Recoveries({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser()?.id; const navigate = useNavigate(); const table = useServerTable({ pageSize: 20, resetKey: company.id }); const [deciding, setDeciding] = useState<{ row: Recovery; step: Step } | null>(null); const [approve] = useApproveRecoveryMutation(); const [reject] = useRejectRecoveryMutation();
  const query = useRecoveriesQuery({ ...ledgerAudit.losses, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => backColumn.columns([
    backColumn.accessor("date", { header: "Day", size: 100, cell: ({ row }) => ledgerDate(row.original.date) }), backColumn.accessor("customer", { header: "Invoice", size: 190, cell: ({ row: { original: row } }) => twoLines(<span className="font-medium">{row.document}</span>, row.customer) }),
    backColumn.accessor("amount", { header: rightHead("Came back"), size: 130, cell: ({ row: { original: row } }) => rightCell(formatMoney(row.amount, row.currency.symbol)) }), backColumn.accessor("reason", { header: "What happened", size: 220, cell: ({ row }) => twoLines(row.original.reason) }),
    backColumn.accessor("status", { header: "Status", size: 190, cell: ({ row: { original: row } }) => <AskedState row={row} me={me} now={postedNow(row)} /> }),
    backColumn.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for ${row.document}`} items={[...decisionItems(row, me, { approve: ledgerKeys.approveRecovery, reject: ledgerKeys.rejectRecovery }, (step) => setDeciding({ row, step })), ...(row.entry ? [{ id: "entry", label: "Open the entry", icon: FileText, require: entriesAccess, onSelect: () => { if (row.entry) void navigate(entryPath(row.entry.id, company.id)); } }] : [])]} /> }),
  ]), [company.id, me, navigate]);
  const base = { ...ledgerAudit.losses, companyId: company.id, id: deciding?.row.id ?? "" };
  return <><PagedTable label="Debts paid after all" query={query} schema={recoverySchema} table={table} columns={columns} unread="The recoveries could not be read." empty="No written-off debt came back" />
    {deciding ? <RequestDecision title={`${formatMoney(deciding.row.amount, deciding.row.currency.symbol)} of ${deciding.row.document} came back`} detail={`${deciding.row.customer} owes it again, so its payment can be matched. ${sentence(deciding.row.reason)}`} approving={deciding.step === "approve"} approveKey={ledgerKeys.approveRecovery} rejectKey={ledgerKeys.rejectRecovery}
      approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={() => setDeciding(null)} /> : null}</>;
}

/** Debts a company gave up, and what customers paid of them after all. */
export function WriteOffsPage() {
  return <LedgerFrame title="Write-offs" description="Debts that will not be paid. One person asks from an invoice under Open Items and another approves." keepView>
    {(company) => <BookTabs key={company.id} label="Write-offs" tabs={[{ value: "given-up", label: "Written off", content: () => <WriteOffs company={company} /> }, { value: "came-back", label: "Paid after all", content: () => <Recoveries company={company} /> }]} />}</LedgerFrame>;
}
