import { useMemo, useState } from "react";
import { Hand, Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { usePaymentRunsQuery } from "../api/bank-api";
import { newPaymentsAccess } from "../lib/access";
import { methodLabel, paymentRunPath } from "../lib/bank";
import { decision, ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { runName, runStatusLabel, runSummarySchema, type PaymentRunSummary } from "../lib/payments";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { HoldSupplierDialog, PaymentHoldsTable } from "./payment-holds";
import { ViewButtons } from "./view-buttons";

const column = dataTableColumns<PaymentRunSummary>();
const views = [{ view: "runs", label: "All payments", key: ledgerKeys.viewPayments, filter: {} }, { view: "waiting", label: "Awaiting approval", key: ledgerKeys.viewPayments, filter: { status: decision.waiting } },
  { view: "unfinished", label: "Not finished", key: ledgerKeys.viewPayments, filter: { unfinished: true } }, { view: "holds", label: "On hold", key: ledgerKeys.viewHolds, filter: {} }] as const;
const columns = column.columns([
  column.accessor("number", { header: "Payment run", size: 125, cell: ({ row: { original: run } }) => twoLines(<span className="font-medium">{runName(run)}</span>, methodLabel(run.method)) }),
  column.accessor("payDate", { header: "Pay on", size: 105, cell: ({ row }) => ledgerDate(row.original.payDate) }),
  column.accessor("bankAccount", { header: "From", size: 155, cell: ({ row }) => twoLines(row.original.bankAccount) }),
  column.accessor("payments", { header: rightHead("Payments"), size: 85, cell: ({ row }) => rightCell(row.original.payments) }),
  column.display({ id: "totals", header: rightHead("Total"), size: 140, cell: ({ row }) => rightCell(row.original.totals.map((total) => <div key={total.currency.id}>{formatMoney(total.amount, total.currency.symbol)}</div>)) }),
  column.accessor((run) => run.createdBy ?? "", { id: "by", header: "Prepared by", size: 115, cell: ({ row }) => twoLines(row.original.createdBy ?? "–") }),
  column.accessor((run) => runStatusLabel(run), { id: "state", header: "Status", size: 145, cell: ({ row: { original: run } }) => <><StatusBadge status={run.status} label={runStatusLabel(run)} />{run.status === decision.approved && run.unfinished ? <div className="text-xs text-muted-foreground">{run.unfinished} not finished</div> : null}</> }),
]);

function RunsTable({ company, view }: { company: LedgerCompany; view: (typeof views)[number] }) {
  const navigate = useNavigate(); const table = useServerTable({ pageSize: 20, resetKey: view.view });
  const query = usePaymentRunsQuery({ ...ledgerAudit.payments, companyId: company.id, page: table.page, pageSize: table.pageSize, ...view.filter }, { refetchOnMountOrArgChange: true });
  return <PagedTable label="Payment runs" query={query} schema={runSummarySchema} table={table} columns={columns} unread="The payments could not be read." empty="No payments" onRowOpen={(run) => void navigate(paymentRunPath(company.id, run.id))} />;
}

function Payments({ company }: { company: LedgerCompany }) {
  const { has } = useAccess(); const [params] = useSearchParams(); const allowed = views.filter((item) => has(item.key));
  const view = allowed.find((item) => item.view === params.get("view")) ?? allowed[0]; if (!view) return null;
  return <><ViewButtons label="Show" views={allowed} current={view.view} />{view.view === "holds" ? <PaymentHoldsTable company={company} /> : <RunsTable company={company} view={view} />}</>;
}

/** Payments to suppliers, from choosing the bills to what the bank did. */
export function PaymentsPage() {
  const [holding, setHolding] = useState(false); const [params] = useSearchParams(); const { has } = useAccess(); const holds = params.get("view") === "holds" || !has(ledgerKeys.viewPayments);
  const action = useMemo(() => (company: LedgerCompany) => holds ? <PermissionGuard require={ledgerKeys.holdPayment}><Button size="sm" onClick={() => setHolding(true)}><Hand />Hold a supplier</Button></PermissionGuard>
    : <PermissionGuard require={newPaymentsAccess}><Button size="sm" asChild><Link to={ledgerPath("payments/new", company.id)}><Plus />New payments</Link></Button></PermissionGuard>, [holds]);
  return <LedgerFrame title="Payments" description="Choose bills, let another person approve, give the file to the bank yourself, then record what the bank did. ORYX never sends money." action={action} keepView>
    {(company) => <><Payments key={company.id} company={company} />{holding ? <HoldSupplierDialog company={company} onClose={() => setHolding(false)} /> : null}</>}
  </LedgerFrame>;
}
