import { PrintHeader, PrintFacts, PrintTable, type PrintColumn } from "@/shared/print/print-sheet";
import { formatDate } from "@/shared/format/dates";
import type { Payslip } from "../schemas/contracts";
import { money } from "../lib/money";
export const payslipLineTypes = ["Allowance", "Addition", "Statutory deduction", "Other deduction", "Tax", "Tax relief"] as const;
export const payslipTotals = [
  ["monthlySalary", "Full month's basic salary"],
  ["basicSalary", "Basic salary for days paid"],
  ["totalAllowances", "Allowances"],
  ["totalAdditions", "Additions"],
  ["grossPay", "Gross pay"],
  ["totalReliefs", "Reliefs"],
  ["taxableIncome", "Taxable income"],
  ["ssnitEmployeeContribution", "SSNIT employee"],
  ["ssnitEmployerContribution", "SSNIT employer"],
  ["tier2Contribution", "Tier 2"],
  ["tier3Contribution", "Tier 3"],
  ["payeTax", "PAYE, all income tax"],
  ["bonusTax", "Of which tax on bonus"],
  ["overtimeTax", "Of which tax on overtime"],
  ["totalDeductions", "Total deductions"],
  ["netPay", "Net pay"],
] as const;
/** "26 of 31, 5 unpaid leave". Someone paid only what was still owed after leaving has no days. */
export const daysPaid = (row: Payslip): string => `${row.paidDays} of ${row.periodDays}${row.unpaidLeaveDays ? `, ${row.unpaidLeaveDays} unpaid leave` : ""}`;
const columns: PrintColumn<Payslip["lineItems"][number]>[] = [
  { id: "type", header: "Type", cell: (row) => payslipLineTypes[row.type] },
  { id: "description", header: "Description", cell: (row) => row.description },
  { id: "amount", header: "Amount (GHS)", align: "right", cell: (row) => money(row.amount) },
];
export function PayslipDocument({ row }: { row: Payslip }) {
  return (
    <>
      <PrintHeader title="Payslip" reference={row.staffNumber} />
      <PrintFacts
        facts={[
          { label: "Employee", value: row.employeeName },
          { label: "Department", value: row.department },
          { label: "Designation", value: row.designation },
          { label: "Period starts", value: formatDate(row.periodStart) },
          { label: "Period ends", value: formatDate(row.periodEnd) },
          { label: "Days paid", value: daysPaid(row) },
          ...(row.leftOn ? [{ label: "Left on", value: formatDate(row.leftOn) }] : []),
        ]}
      />
      <PrintTable
        caption="Payroll line items"
        columns={columns}
        rows={row.lineItems}
        rowKey={(_item, index) => String(index)}
        empty="No line items recorded."
      />
      <PrintFacts
        facts={payslipTotals.map(([key, label]) => ({ label: `${label} (GHS)`, value: money(row[key]) }))}
      />
    </>
  );
}
