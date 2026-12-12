import { expect, it } from "vitest";
import { bankAdviceReady, employedInPeriod, payrollActionProblem, payrollReconciliation, periodEnd } from "./lib/integrity";
import { payrollRun as run, payslip as slip, employeeId } from "./payroll-fixture";
it("submits a draft again after a rejection, and nothing but a draft", () => {
  expect(payrollActionProblem({ ...run, status: 0 }, "submit")).toBeNull();
  expect(payrollActionProblem({ ...run, status: 0, employeeCount: 0 }, "submit")).toBeNull();
  expect(payrollActionProblem({ ...run, status: 2 }, "submit")).not.toBeNull();
});
it("offers bank advice only for approved or processed payroll", () => {
  expect([0, 1, 2, 3, 4].filter((status) => bankAdviceReady({ ...run, status: status as typeof run.status }))).toEqual([2, 3]);
});
it("expects pay only for people employed by the end of the period", () => {
  expect(employedInPeriod(run, "2026-10-31T00:00:00Z")).toBe(true);
  expect(employedInPeriod(run, "2026-11-01T00:00:00Z")).toBe(false);
  expect(employedInPeriod(run, undefined)).toBe(true);
});
it("counts one month from any start date, like the server", () => {
  const ends = (year: number, month: number, day: number) => periodEnd(new Date(year, month, day)).toDateString();
  expect(ends(2026, 9, 1)).toBe(new Date(2026, 9, 31).toDateString());
  expect(ends(2026, 9, 26)).toBe(new Date(2026, 10, 25).toDateString());
  expect(ends(2026, 0, 31)).toBe(new Date(2026, 1, 27).toDateString());
  expect(ends(2026, 11, 1)).toBe(new Date(2026, 11, 31).toDateString());
});
it("accepts the final pay of someone who has left, but not a payslip nobody can explain", () => {
  const twice = { ...run, employeeCount: 2, totalGrossPay: 200, totalNetPay: 160, totalPayeTax: 20, totalSsnitEmployeeContribution: 20, totalSsnitEmployerContribution: 10 };
  const other = { ...slip, id: employeeId, employeeId: "958da105-a506-44a9-8ff5-8d005a54f294" };
  expect(payrollReconciliation(twice, [slip, { ...other, leftOn: "2026-10-10T00:00:00Z" }], [employeeId])).toBeNull();
  expect(payrollReconciliation(twice, [slip, other], [employeeId])).toContain("cover exactly");
});
it("requires approved status and the approved flag before recording payroll as paid", () => {
  expect(payrollActionProblem({ ...run, status: 2 }, "process")).not.toBeNull();
  expect(payrollActionProblem({ ...run, status: 2, approved: true }, "process")).toBeNull();
  expect(payrollActionProblem({ ...run, status: 3, approved: true }, "cancel")).not.toBeNull();
});
it("reconciles full active employee coverage, unique identities and every payroll summary total", () => {
  expect(payrollReconciliation(run, [slip], [employeeId])).toBeNull();
  expect(payrollReconciliation(run, [slip], [employeeId, "missing"])).toContain("cover exactly");
  expect(payrollReconciliation({ ...run, totalNetPay: 79 }, [slip], [employeeId])).toContain("summary totals");
  expect(payrollReconciliation({ ...run, employeeCount: 2 }, [slip, slip], [employeeId])).toContain("repeated");
});
it("does not approve negative net pay, wrong periods or an unreconciled individual payslip", () => {
  expect(payrollReconciliation(run, [{ ...slip, periodEnd: "2025-01-01T00:00:00Z" }], [employeeId])).not.toBeNull();
  expect(payrollReconciliation(run, [{ ...slip, netPay: -1 }], [employeeId])).not.toBeNull();
  expect(payrollReconciliation(run, [{ ...slip, totalDeductions: 19 }], [employeeId])).not.toBeNull();
});
