import { useMemo, useState } from "react";
import { FileUp, Import } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePayrollsQuery } from "../api/ledger-api";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { onItsWay, payrollKind, payrollKindLabel, payrollPath, payrollStatus, payrollStatusLabel, payrollSummarySchema, type PayrollSummary } from "../lib/payroll";
import { statementAmount } from "../lib/statements";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { PayrollRunDialog } from "./payroll-run-dialog";
import { PayrollSheetDialog } from "./payroll-sheet-dialog";

const column = dataTableColumns<PayrollSummary>();
const views = [{ view: "all", label: "All", status: null }, { view: "waiting", label: "Awaiting approval", status: payrollStatus.waiting }, { view: "approved", label: "Approved", status: payrollStatus.approved }, { view: "rejected", label: "Rejected", status: payrollStatus.rejected }, { view: "reversed", label: "Reversed", status: payrollStatus.reversed }] as const;

function PayrollsTable({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate(); const [params, setParams] = useSearchParams();
  const current = views.find((item) => item.view === params.get("view")) ?? views[0];
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${current.view}` });
  const [posting, setPosting] = useState(false);
  const query = usePayrollsQuery({ ...ledgerAudit.payroll, companyId: company.id, page: table.page, pageSize: table.pageSize, ...(current.status === null ? {} : { status: current.status }) }, { refetchOnMountOrArgChange: true, pollingInterval: posting ? 3000 : 0, skipPollingIfUnfocused: true });
  const parsed = useMemo(() => query.currentData ? payrollSummarySchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  // ORYX posts within seconds of the approval. One with a reason to wait needs a person, so looking again does not help.
  const moving = rows.some((row) => onItsWay(row) && !row.waitReason);
  if (moving !== posting) setPosting(moving);
  const columns = useMemo(() => {
    const right = (value: string) => <div className="whitespace-nowrap text-right tabular-nums">{value}</div>;
    return column.columns([
      column.accessor("reference", { header: "Payroll", size: 150, cell: ({ row: { original: row } }) => <div className="whitespace-normal break-words"><div className="font-medium">{row.reference}</div><div className="text-xs text-muted-foreground">{row.staffGroup}{row.kind === payrollKind.regular ? "" : ` · ${payrollKindLabel(row.kind)}`}</div></div> }),
      column.accessor("periodEnd", { header: "For", size: 122, cell: ({ row: { original: row } }) => <div className="whitespace-normal">{ledgerDate(row.periodStart)} to {ledgerDate(row.periodEnd)}</div> }),
      column.accessor("grossPay", { header: () => right("Gross pay"), size: 145, cell: ({ row: { original: row } }) => right(statementAmount(row.grossPay, row.currency.symbol)) }),
      column.accessor("employerCost", { header: () => right("Employer cost"), size: 135, cell: ({ row: { original: row } }) => right(statementAmount(row.employerCost, row.currency.symbol)) }),
      column.accessor("netPay", { header: () => right("Net pay"), size: 140, cell: ({ row: { original: row } }) => right(statementAmount(row.netPay, row.currency.symbol)) }),
      column.accessor("status", { header: "Status", size: 190, cell: ({ row: { original: row } }) => <div><StatusBadge status={row.status} label={payrollStatusLabel(row)} />
        <div className="whitespace-normal break-words text-xs text-muted-foreground">{row.entry ? `Entry ${row.entry.number ?? ""}` : row.waitReason ?? `Brought in by ${row.createdBy ?? "–"}`}</div></div> }),
    ]);
  }, []);
  return <>
    <div role="group" aria-label="Status" className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.view} size="sm" variant={item === current ? "default" : "outline"} aria-pressed={item === current}
      onClick={() => setParams({ company: company.id, ...(item.status === null ? {} : { view: item.view }) }, { replace: true })}>{item.label}</Button>)}</div>
    <ServerDataTable label="Payrolls" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading && !posting} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(payrollPath(row.id, company.id))}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The payrolls could not be read." : null} emptyTitle="No payrolls" /></>;
}

/** Approved payrolls as totals in the books. */
export function PayrollsPage() {
  const [adding, setAdding] = useState<"run" | "sheet" | null>(null); const close = () => setAdding(null);
  return <LedgerFrame title="Payroll entries" description="Payrolls in the books as totals, never the pay of one person. One person brings a payroll in and another approves it; ORYX then posts it."
    action={() => <><PermissionGuard require={ledgerKeys.uploadPayrollSheet}><Button size="sm" variant="outline" onClick={() => setAdding("sheet")}><FileUp />Upload totals</Button></PermissionGuard>
      <PermissionGuard require={ledgerKeys.importPayrollRun}><Button size="sm" onClick={() => setAdding("run")}><Import />Bring in ORYX payroll</Button></PermissionGuard></>}>
    {(company) => <><PayrollsTable company={company} />
      {adding === "run" ? <PayrollRunDialog company={company} onClose={close} /> : null}{adding === "sheet" ? <PayrollSheetDialog company={company} corrects={null} onClose={close} /> : null}</>}
  </LedgerFrame>;
}
