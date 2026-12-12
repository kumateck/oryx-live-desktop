import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { payrollConfigApi } from "../api/config-api";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { PayGrade, PensionRate, OvertimeRate } from "../schemas/contracts";
import { ConfigActions } from "./config-actions";
const grade = dataTableColumns<PayGrade>();
const rate = dataTableColumns<PensionRate>();
const gradeColumns = grade.columns([
  grade.accessor("name", { header: "Grade" }),
  grade.accessor("minSalary", { header: "Minimum (GHS)" }),
  grade.accessor("maxSalary", { header: "Maximum (GHS)" }),
  grade.accessor((row) => (row.level === null ? "Not assigned" : ["Junior staff", "Senior staff", "Senior management"][row.level]), {
    id: "level",
    header: "Level",
  }),
  grade.display({ id: "actions", header: "", size: 40, cell: ({ row }) => <ConfigActions record={{ kind: "grade", row: row.original }} /> }),
]);
const pensionColumns = rate.columns([
  rate.accessor("employeeRate", { header: "Employee (%)" }),
  rate.accessor("employerRate", { header: "Employer (%)" }),
  rate.accessor("tier2Rate", { header: "Tier 2 (%)" }),
  rate.accessor("insurableEarningsCeiling", { header: "Ceiling (GHS)" }),
  rate.accessor((row) => formatDate(row.effectiveFrom) ?? "Not recorded", { id: "from", header: "Effective from" }),
  rate.accessor((row) => formatDate(row.effectiveTo) ?? "No end date", { id: "to", header: "Effective until" }),
  rate.display({ id: "actions", header: "", size: 40, cell: ({ row }) => <ConfigActions record={{ kind: "pension", row: row.original }} /> }),
]);
const overtime = dataTableColumns<OvertimeRate>();
const paidGrades = (row: OvertimeRate): string =>
  [row.juniorStaff ? "Junior staff" : "", row.seniorStaff ? "Senior staff" : "", row.seniorManagement ? "Senior management" : ""].filter(Boolean).join(", ");
const overtimeColumns = overtime.columns([
  overtime.accessor((row) => formatDate(row.effectiveFrom) ?? "Not recorded", { id: "from", header: "Effective from" }),
  overtime.accessor("workingDayRate", { header: "Working day (x)" }),
  overtime.accessor("restDayRate", { header: "Rest day (x)" }),
  overtime.accessor("holidayRate", { header: "Public holiday (x)" }),
  overtime.accessor("monthlyHours", { header: "Hours a month" }),
  overtime.accessor(paidGrades, { id: "grades", header: "Paid to" }),
  overtime.display({ id: "actions", header: "", size: 40, cell: ({ row }) => <ConfigActions record={{ kind: "overtime", row: row.original }} /> }),
]);
export function GradesTable() {
  const query = payrollConfigApi.usePayrollGradesQuery();
  return (
    <ClientDataTable
      label="Pay grades"
      columns={gradeColumns}
      rows={query.currentData ?? []}
      getRowId={(row) => row.id}
      loading={query.isLoading}
      refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : null}
      onRetry={() => void query.refetch()}
      initialPageSize={30}
      emptyTitle="No pay grades"
      emptyDescription="Add the configured pay grades for this organisation."
    />
  );
}
export function PensionTable() {
  const query = payrollConfigApi.usePayrollPensionRatesQuery();
  return (
    <ClientDataTable
      label="SSNIT rates"
      columns={pensionColumns}
      rows={query.currentData ?? []}
      getRowId={(row) => row.id}
      loading={query.isLoading}
      refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : null}
      onRetry={() => void query.refetch()}
      initialPageSize={30}
      emptyTitle="No SSNIT rates"
      emptyDescription="Add the organisation's configured effective-dated rates."
    />
  );
}
export function OvertimeTable() {
  const query = payrollConfigApi.usePayrollOvertimeRatesQuery();
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Approved overtime is paid at these multiples of hourly basic pay. A rate applies until the next one starts. Payroll cannot be submitted with approved
        overtime that no rate covers.
      </p>
      <ClientDataTable
        label="Overtime rates"
        columns={overtimeColumns}
        rows={query.currentData ?? []}
        getRowId={(row) => row.id}
        loading={query.isLoading}
        refreshing={query.isFetching && !query.isLoading}
        error={query.error ? apiErrorMessage(query.error) : null}
        onRetry={() => void query.refetch()}
        initialPageSize={30}
        emptyTitle="No overtime rates"
        emptyDescription="Add the organisation's overtime rates before paying overtime."
      />
    </div>
  );
}
