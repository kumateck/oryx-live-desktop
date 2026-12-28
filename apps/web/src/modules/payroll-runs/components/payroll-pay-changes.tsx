import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { payrollApi } from "../api/payroll-api";
import { payChangeKinds, type PayChange } from "../schemas/contracts";
import { money } from "@/shared/payroll/money";
export function payChangeText(row: PayChange): string {
  const what = row.description ? `${payChangeKinds[row.kind]}: ${row.description}` : payChangeKinds[row.kind];
  return row.removed ? `${what} (removed)` : what;
}
const c = dataTableColumns<PayChange>();
const columns = c.columns([
  c.accessor("employeeName", { header: "Employee" }),
  c.accessor(payChangeText, { id: "change", header: "Change" }),
  c.accessor((row) => (row.previousAmount == null ? "–" : money(row.previousAmount)), { id: "previous", header: "Before (GHS)", enableSorting: false }),
  c.accessor("amount", { header: "Amount (GHS)", cell: ({ row }) => (row.original.kind === 4 ? "–" : money(row.original.amount)) }),
  c.accessor("effectiveFrom", { header: "From", cell: ({ row }) => formatDate(row.original.effectiveFrom) }),
  c.accessor((row) => row.changedBy || "Not recorded", { id: "by", header: "Entered by" }),
  c.accessor("changedAt", { header: "Entered", cell: ({ row }) => formatDateTime(row.original.changedAt) }),
]);
/** What an approver compares against the paperwork: every pay change this run is the first to use. */
export function PayrollPayChanges({ id }: { id: string }) {
  const query = payrollApi.usePayrollRunPayChangesQuery(id);
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">Pay changes in this run</h2>
      <p className="text-sm text-muted-foreground">
        Salaries, additions, deductions and tax reliefs entered or removed since the last approved payroll. A salary includes its allowances; a tax relief is the
        yearly amount. A bank account changed at the employee's request has no amount.
      </p>
      <ClientDataTable
        label="Pay changes"
        rows={query.currentData}
        columns={columns}
        getRowId={(row) => [row.employeeId, row.kind, row.changedAt, row.description, row.amount].join(":")}
        loading={query.isLoading}
        refreshing={query.isFetching && !query.isLoading}
        error={query.error ? apiErrorMessage(query.error) : null}
        onRetry={() => void query.refetch()}
        emptyTitle="No pay changes"
        emptyDescription="Everyone in this run is paid on the same terms as in the last approved payroll."
      />
    </section>
  );
}
