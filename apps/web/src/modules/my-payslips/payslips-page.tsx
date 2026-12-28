import { Link } from "react-router";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { money } from "@/shared/payroll/money";
import type { Payslip } from "@/shared/payroll/payslip-contract";
import { daysPaid } from "@/shared/payroll/payslip-document";
import { myPayslipsApi, myPayslipsRoot } from "./api";

const column = dataTableColumns<Payslip>();
const columns = column.columns([
  column.display({ id: "period", header: "Pay period", cell: ({ row }) => <Link className="font-medium text-primary hover:underline" to={`${myPayslipsRoot}/${encodeURIComponent(row.original.id)}`}>{formatDate(row.original.periodStart)} to {formatDate(row.original.periodEnd)}</Link> }),
  column.accessor(daysPaid, { id: "days", header: "Days paid", enableSorting: false }),
  column.accessor("grossPay", { header: "Gross pay (GHS)", enableSorting: false, cell: ({ row }) => money(row.original.grossPay) }),
  column.accessor("totalDeductions", { header: "Deductions (GHS)", enableSorting: false, cell: ({ row }) => money(row.original.totalDeductions) }),
  column.accessor("netPay", { header: "Net pay (GHS)", enableSorting: false, cell: ({ row }) => <span className="font-medium">{money(row.original.netPay)}</span> }),
]);

/** The signed-in person's own payslips, newest first. */
export function MyPayslipsPage() {
  const table = useServerTable({});
  const query = myPayslipsApi.useMyPayslipsQuery({ page: table.page, pageSize: table.pageSize });
  const rows = query.currentData?.data ?? [];
  return <section className="page-fill">
    <PageHeader title="My payslips" crumbs={[{ label: "My payslips" }]} />
    <ServerDataTable label="My payslips" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.currentData, table, rows.length).totalRows}
      onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : null} onRetry={() => { void query.refetch(); }}
      emptyTitle="No payslips yet" emptyDescription="A payslip appears here once its payroll is processed." />
  </section>;
}
