import { useMemo, useState } from "react";
import { Eye, FileText, Percent, Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns, useServerTable } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveLossMutation, useApproveLossRatesMutation, useLossRatesQuery, useLossRunsQuery, useRejectLossMutation, useRejectLossRatesMutation } from "../api/credit-api";
import { useRead } from "../hooks/use-read";
import { entriesAccess } from "../lib/access";
import { beingPosted, lossBands, lossRatesSchema, lossRunSchema, type LossRates, type LossRun } from "../lib/credit";
import { entryPath, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { BookTabs } from "./book-tabs";
import { AskedState, postedNow } from "./credit-form";
import { RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { LossDialog, RatesDialog } from "./loss-dialogs";
import { LossFigures, LossRows } from "./loss-rows";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { RequestDecision } from "./request-decision";
import { decisionItems, type Step } from "./setup-decision";

const runColumn = dataTableColumns<LossRun>(); const rateColumn = dataTableColumns<LossRates>(); const ratesSchema = lossRatesSchema.array();
const rateText = (row: LossRates) => lossBands.map(([name, label]) => `${label} ${row[name]}%`).join(", ");

function Runs({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser()?.id; const navigate = useNavigate(); const table = useServerTable({ pageSize: 20, resetKey: company.id }); const [acting, setActing] = useState<{ row: LossRun; step: Step | "see" } | null>(null); const [preparing, setPreparing] = useState(false); const [posting, setPosting] = useState(false);
  const [approve] = useApproveLossMutation(); const [reject] = useRejectLossMutation();
  const query = useLossRunsQuery({ ...ledgerAudit.losses, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true, pollingInterval: posting ? 3000 : 0, skipPollingIfUnfocused: true });
  const moving = useMemo(() => { const parsed = lossRunSchema.array().safeParse(query.currentData?.data ?? []); return parsed.success && parsed.data.some(beingPosted); }, [query.currentData]); if (moving !== posting) setPosting(moving);
  const columns = useMemo(() => runColumn.columns([
    runColumn.accessor("date", { header: "Month end", size: 120, cell: ({ row }) => ledgerDate(row.original.date) }),
    runColumn.accessor("needed", { header: rightHead("Expected loss"), size: 150, cell: ({ row: { original: row } }) => rightCell(formatMoney(row.needed, row.currency.symbol)) }), runColumn.accessor("held", { header: rightHead("Set aside before"), size: 150, cell: ({ row: { original: row } }) => rightCell(statementAmount(row.held, row.currency.symbol)) }),
    runColumn.accessor((row) => row.needed - row.held, { id: "change", header: rightHead("Change"), size: 150, cell: ({ row: { original: row } }) => rightCell(statementAmount(row.needed - row.held, row.currency.symbol)) }),
    runColumn.accessor("status", { header: "Status", size: 260, cell: ({ row: { original: row } }) => <AskedState row={row} me={me} now={postedNow(row, row.needed === row.held)} /> }),
    runColumn.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for ${ledgerDate(row.date)}`} items={[{ id: "see", label: "See each customer", icon: Eye, require: ledgerKeys.viewLosses, onSelect: () => setActing({ row, step: "see" }) },
      ...decisionItems(row, me, { approve: ledgerKeys.approveLoss, reject: ledgerKeys.rejectLoss }, (step) => setActing({ row, step })), ...(row.entry ? [{ id: "entry", label: "Open the entry", icon: FileText, require: entriesAccess, onSelect: () => { if (row.entry) void navigate(entryPath(row.entry.id, company.id)); } }] : [])]} /> }),
  ]), [company.id, me, navigate]);
  const base = { ...ledgerAudit.losses, companyId: company.id, id: acting?.row.id ?? "" }; const close = () => setActing(null); const row = acting?.row;
  return <><PermissionGuard require={ledgerKeys.createLoss}><div className="flex justify-end"><Button size="sm" onClick={() => setPreparing(true)}><Plus />Work out a month end</Button></div></PermissionGuard>
    <PagedTable label="Expected losses" query={query} schema={lossRunSchema} table={table} columns={columns} unread="The expected losses could not be read." empty="Nothing is worked out yet" />
    {preparing ? <LossDialog company={company} onClose={() => setPreparing(false)} /> : null}
    {row && acting.step === "see" ? <Dialog open onOpenChange={(open) => { if (!open) close(); }}><DialogContent className="sm:max-w-5xl"><DialogHeader><DialogTitle>Expected losses on {ledgerDate(row.date)}</DialogTitle><DialogDescription>As they were worked out when they were sent for approval.</DialogDescription></DialogHeader><DialogBody className="space-y-4"><LossFigures needed={row.needed} held={row.held} symbol={row.currency.symbol} /><LossRows rows={row.rows} symbol={row.currency.symbol} /></DialogBody></DialogContent></Dialog> : null}
    {row && acting.step !== "see" ? <RequestDecision title={`expected losses on ${ledgerDate(row.date)}`} detail={`${formatMoney(row.needed, row.currency.symbol)} is expected not to be paid, and ${statementAmount(row.held, row.currency.symbol)} was set aside. ORYX posts the change.`} posts={false} approving={acting.step === "approve"} approveKey={ledgerKeys.approveLoss} rejectKey={ledgerKeys.rejectLoss}
      approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={close} /> : null}</>;
}

function Rates({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser()?.id; const [adding, setAdding] = useState(false); const [deciding, setDeciding] = useState<{ row: LossRates; step: Step } | null>(null); const [approve] = useApproveLossRatesMutation(); const [reject] = useRejectLossRatesMutation();
  const query = useLossRatesQuery({ ...ledgerAudit.losses, companyId: company.id }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, ratesSchema, "The rates could not be read.");
  const columns = useMemo(() => rateColumn.columns([
    rateColumn.accessor("fromDate", { header: "First day", size: 100, cell: ({ row }) => ledgerDate(row.original.fromDate) }), ...lossBands.map(([name, label]) => rateColumn.accessor(name, { header: rightHead(label), size: 84, cell: ({ row }) => rightCell(`${row.original[name]}%`) })),
    rateColumn.accessor("basis", { header: "Where they come from", size: 155, cell: ({ row }) => twoLines(row.original.basis) }), rateColumn.accessor("status", { header: "Status", size: 160, cell: ({ row: { original: row } }) => <AskedState row={row} me={me} now={{ label: row.inUse ? "In use" : "Approved", quiet: !row.inUse }} /> }),
    rateColumn.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for the rates from ${ledgerDate(row.fromDate)}`} items={decisionItems(row, me, { approve: ledgerKeys.approveLossRates, reject: ledgerKeys.rejectLossRates }, (step) => setDeciding({ row, step }))} /> }),
  ]), [me]);
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading rates" />;
  const base = { ...ledgerAudit.losses, companyId: company.id, id: deciding?.row.id ?? "" };
  return <><PermissionGuard require={ledgerKeys.editLossRates}><div className="flex justify-end"><Button size="sm" onClick={() => setAdding(true)}><Percent />New rates</Button></div></PermissionGuard>
    <ClientDataTable label="Loss rates" columns={columns} rows={data} getRowId={(row) => row.id} refreshing={query.isFetching} emptyTitle="No rates yet" emptyDescription="Expected losses at a month end are worked out from approved rates." />
    {adding ? <RatesDialog company={company} now={data.find((row) => row.inUse) ?? null} onClose={() => setAdding(false)} /> : null}
    {deciding ? <RequestDecision title={`loss rates from ${ledgerDate(deciding.row.fromDate)}`} detail={`${rateText(deciding.row)}. ${deciding.row.basis}`} posts={false} approving={deciding.step === "approve"} approveKey={ledgerKeys.approveLossRates} rejectKey={ledgerKeys.rejectLossRates} approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={() => setDeciding(null)} /> : null}</>;
}

/** What customers owe and are not expected to pay, at each month end. */
export function CreditLossesPage() {
  return <LedgerFrame title="Expected losses" description="What customers owe and are not expected to pay. One person works it out and another approves it; ORYX posts the change." keepView>
    {(company) => <BookTabs key={company.id} label="Expected losses" tabs={[{ value: "months", label: "Month ends", content: () => <Runs company={company} /> }, { value: "rates", label: "Rates", content: () => <Rates company={company} /> }]} />}</LedgerFrame>;
}
