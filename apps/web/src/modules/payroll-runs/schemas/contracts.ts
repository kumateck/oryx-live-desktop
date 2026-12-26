import { z } from "zod";
export { slipSchema, slipsSchema, type Payslip } from "@/shared/payroll/payslip-contract";
const amount = z.number().finite();
const date = z.iso.datetime({ local: true, offset: true });
const text = z
  .string()
  .nullish()
  .transform((value) => value ?? "");
export enum PayrollStatus {
  Draft,
  PendingApproval,
  Approved,
  Processed,
  Cancelled,
}
export const runSchema = z.object({
  id: z.uuid(),
  periodStart: date,
  periodEnd: date,
  status: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  approved: z.boolean(),
  employeeCount: z.number().int().nonnegative(),
  totalGrossPay: amount,
  totalNetPay: amount,
  totalPayeTax: amount,
  totalSsnitEmployeeContribution: amount,
  totalSsnitEmployerContribution: amount,
  createdAt: date,
});
export const payChangeKinds = ["Salary", "Addition", "Deduction", "Tax relief", "Bank account"] as const;
export const payChangesSchema = z.array(
  z.object({
    employeeId: z.uuid(),
    employeeName: text,
    staffNumber: text,
    kind: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    description: text,
    amount,
    previousAmount: amount.nullish(),
    removed: z.boolean(),
    effectiveFrom: date,
    changedBy: text,
    changedAt: date,
  }),
);
export const payrollChecksSchema = z.array(z.object({ employeeId: z.uuid(), employeeName: text, staffNumber: text, message: z.string().min(1) }));
export type PayrollCheck = z.infer<typeof payrollChecksSchema>[number];
export type PayChange = z.infer<typeof payChangesSchema>[number];
const meta = { pageIndex: z.number().int().positive(), pageCount: z.number().int().nonnegative(), totalRecordCount: z.number().int().nonnegative() };
export const runsSchema = z.object({ ...meta, data: z.array(runSchema) });
export type PayrollRun = z.infer<typeof runSchema>;
export const payrollAudit = { module: "HR Management", subModule: "Payroll Runs" };
export const payrollRoot = "/hr/payroll-runs";
export const payrollPermissions = {
  view: "CanViewPayrollRuns",
  create: "CanCreatePayrollRun",
  approve: "CanApprovePayrollRun",
  cancel: "CanCancelPayrollRun",
  payslip: "CanViewPayslip",
  advice: "CanExportBankAdvice",
  register: "CanExportPayrollRegister",
  paye: "CanExportPayeReturn",
  annualPaye: "CanExportAnnualPayeReturn",
  ssnit: "CanExportSsnitReturn",
  tier2: "CanExportTier2Return",
  compensation: "CanViewCompensation",
} as const;
export const statuses = ["Draft", "Pending approval", "Approved", "Processed", "Cancelled"] as const;
