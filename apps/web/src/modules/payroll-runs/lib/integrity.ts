import type { PayrollRun, Payslip } from "../schemas/contracts";
import { PayrollStatus } from "../schemas/contracts";
export type PayrollAction = "submit" | "approve" | "reject" | "process" | "cancel";
export function payrollActionProblem(run: PayrollRun, action: PayrollAction): string | null {
  if (action === "submit")
    return run.status !== PayrollStatus.Draft ? "Only draft payroll can be submitted." : null;
  if (action === "approve" || action === "reject") return run.status !== PayrollStatus.PendingApproval ? "Only a pending payroll run can be reviewed." : null;
  if (action === "process") return run.status !== PayrollStatus.Approved || !run.approved ? "Only an approved payroll run can be marked processed." : null;
  return run.status === PayrollStatus.Processed || run.status === PayrollStatus.Cancelled ? "Processed or cancelled payroll cannot be cancelled." : null;
}
/** A payroll covers one month. This is its last day, counted the way the server counts it. */
export function periodEnd(start: Date): Date {
  const month = new Date(start.getFullYear(), start.getMonth() + 2, 0);
  return new Date(month.getFullYear(), month.getMonth(), Math.min(start.getDate(), month.getDate()) - 1);
}
/** Bank advice and the tax and pension returns are for money that will be paid, so they exist only once the payroll is approved. */
export const bankAdviceReady = (run: PayrollRun): boolean => run.status === PayrollStatus.Approved || run.status === PayrollStatus.Processed;
/** Someone who joins after the period has no pay in it. */
export const employedInPeriod = (run: PayrollRun, dateEmployed: string | null | undefined): boolean =>
  !dateEmployed || !(Date.parse(dateEmployed) > Date.parse(run.periodEnd));
const sameMoney = (a: number, b: number): boolean => Math.abs(a - b) < 0.005;
export function payrollReconciliation(run: PayrollRun, slips: readonly Payslip[], activeIds: readonly string[]): string | null {
  if (!slips.length || run.employeeCount !== slips.length)
    return "The generated payslip count does not match the run. Review the complete payroll before approval.";
  if (new Set(activeIds).size !== activeIds.length || new Set(slips.map((slip) => slip.employeeId)).size !== slips.length)
    return "Payroll contains repeated or invalid employee identities.";
  const selected = new Set(slips.map((slip) => slip.employeeId));
  // Somebody who has left is not in the active register. Their payslip is their final pay.
  const current = slips.filter((slip) => slip.leftOn === null);
  if (activeIds.length !== current.length || activeIds.some((id) => !selected.has(id)))
    return "The generated payroll does not cover exactly the current active employee register. Somebody joined, left or changed status after it was submitted. Reject it and submit it again to regenerate the payslips.";
  if (
    slips.some(
      (slip) =>
        slip.payrollRunId !== run.id ||
        slip.periodStart !== run.periodStart ||
        slip.periodEnd !== run.periodEnd ||
        slip.netPay < 0 ||
        !sameMoney(slip.grossPay - slip.totalDeductions, slip.netPay),
    )
  )
    return "A payslip has mismatched period/identity, negative net pay, or unreconciled totals. Review it before approval.";
  const fields = [
    ["totalGrossPay", "grossPay"],
    ["totalNetPay", "netPay"],
    ["totalPayeTax", "payeTax"],
    ["totalSsnitEmployeeContribution", "ssnitEmployeeContribution"],
    ["totalSsnitEmployerContribution", "ssnitEmployerContribution"],
  ] as const;
  return fields.some(
    ([total, item]) =>
      !sameMoney(
        run[total],
        slips.reduce((sum, row) => sum + row[item], 0),
      ),
  )
    ? "Payroll summary totals do not match the complete payslip register."
    : null;
}
export const runEvidence = (run: PayrollRun): string => JSON.stringify(run);
