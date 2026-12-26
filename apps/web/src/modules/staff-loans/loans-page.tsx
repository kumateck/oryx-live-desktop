import { useMemo, useState } from "react";
import { Eye, Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { LoanStage, loanKindLabels, loanPermissions as keys, loanStatusLabel, loansPageSchema, staffLoansApi, type LoanRow } from "@/shared/hr/staff-loans-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { money } from "@/shared/payroll/money";
import { usePageSearch } from "@/shared/search/page-search";
import { CreateLoanDialog } from "./create-dialog";

export const loansRoot = "/hr/staff-loans";
type View = "waiting" | "to-pay" | "repaying" | "closed";
const tabs: readonly TabItem<View>[] = [{ id: "waiting", label: "Waiting" }, { id: "to-pay", label: "To pay out" }, { id: "repaying", label: "Being paid back" }, { id: "closed", label: "Closed" }];
const stageOf: Record<View, LoanStage> = { waiting: LoanStage.Waiting, "to-pay": LoanStage.ToPay, repaying: LoanStage.Repaying, closed: LoanStage.Closed };
const empty: Record<View, string> = { waiting: "Nothing waits for a decision", "to-pay": "Nothing waits to be paid out", repaying: "Nobody owes anything", closed: "No closed loans" };
const column = dataTableColumns<LoanRow>();
const columns = column.columns([
  column.accessor("employeeName", { header: "Employee", size: 200, enableSorting: false, cell: ({ row }) => <span className="break-words"><span className="font-medium">{row.original.employeeName}</span><span className="block text-muted-foreground">{[row.original.staffNumber, row.original.department].filter(Boolean).join(" · ")}</span></span> }),
  column.accessor((row) => loanKindLabels[row.kind], { id: "kind", header: "Request", size: 125, enableSorting: false, cell: ({ row }) => <span>{loanKindLabels[row.original.kind]}<span className="block text-muted-foreground">{formatDate(row.original.requestedAt)}</span></span> }),
  column.accessor((row) => money(row.amount), { id: "amount", header: "Amount (GHS)", size: 125, enableSorting: false, cell: ({ row }) => <span>{money(row.original.amount)}<span className="block text-muted-foreground">over {row.original.months} {row.original.months === 1 ? "month" : "months"}</span></span> }),
  column.accessor((row) => money(row.balance), { id: "balance", header: "Still owed (GHS)", size: 135, enableSorting: false }),
  column.accessor(loanStatusLabel, { id: "status", header: "Status", size: 160, enableSorting: false, cell: ({ row }) => <span className="break-words">{loanStatusLabel(row.original)}</span> }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.employeeName}`}
    items={[{ id: "open", label: "Open", icon: Eye, to: `${loansRoot}/${encodeURIComponent(row.original.id)}`, require: keys.view }]} /> }),
]);

function Loans({ view }: { view: View }) {
  const navigate = useNavigate();
  const search = usePageSearch("loans");
  const table = useServerTable({ resetKey: `${view}|${search}` });
  const query = staffLoansApi.useStaffLoansQuery({ stage: stageOf[view], page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}) });
  const parsed = useMemo(() => query.currentData ? loansPageSchema.safeParse(query.currentData) : null, [query.currentData]);
  const page = parsed?.success ? parsed.data : undefined;
  const rows = page?.data ?? [];
  return <ServerDataTable label="Staff loans" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(page, table, rows.length).totalRows}
    onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned loans the app could not read." : null} onRetry={() => { void query.refetch(); }}
    onRowOpen={(row) => { void navigate(`${loansRoot}/${encodeURIComponent(row.id)}`); }} emptyTitle={empty[view]} emptyDescription="Staff ask on My loans, or you can enter a request for them." />;
}

/** Money the company lent to staff, from the request to the last month taken from pay. */
export function StaffLoansPage() {
  const [view, setView] = useTabParam(tabs, "waiting");
  const [adding, setAdding] = useState(false);
  return <section className="page-fill">
    <PageHeader title="Staff loans" crumbs={[]} actions={<PermissionGuard require={keys.add}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />Enter a request</Button></PermissionGuard>} />
    <Tabs label="Staff loans" tabs={tabs} active={view} onSelect={setView}><Loans view={view} /></Tabs>
    {adding ? <CreateLoanDialog onClose={() => setAdding(false)} /> : null}
  </section>;
}
