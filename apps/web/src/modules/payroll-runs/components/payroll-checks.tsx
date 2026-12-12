import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { payrollApi } from "../api/payroll-api";
import type { PayrollCheck } from "../schemas/contracts";
const c = dataTableColumns<PayrollCheck>();
const columns = c.columns([
  c.accessor("staffNumber", { header: "Staff ID", size: 110 }),
  c.accessor("employeeName", { header: "Employee", size: 180 }),
  c.accessor("message", { header: "What to check", size: 620, cell: ({ row }) => <span className="whitespace-normal">{row.original.message}</span> }),
]);
/** What the calculation cannot settle by itself. Nothing here stops the run. */
export function PayrollChecks({ id }: { id: string }) {
  const query = payrollApi.usePayrollRunChecksQuery(id, { refetchOnMountOrArgChange: true });
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">Things to check</h2>
      <p className="text-sm text-muted-foreground">
        Final pay, earlier months that no longer match the records, and numbers the tax and pension returns need. Earlier months are not corrected by
        themselves: enter the difference as an addition or a deduction.
      </p>
      <ClientDataTable
        label="Payroll checks"
        rows={query.currentData}
        columns={columns}
        getRowId={(row) => `${row.employeeId}:${row.message}`}
        loading={query.isLoading}
        refreshing={query.isFetching && !query.isLoading}
        error={query.error ? apiErrorMessage(query.error) : null}
        onRetry={() => void query.refetch()}
        emptyTitle="Nothing to check"
        emptyDescription="No final pay, late change or missing number was found."
      />
    </section>
  );
}
