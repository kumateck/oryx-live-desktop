import { z } from "zod";
const amount = z.number().finite();
const date = z.iso.datetime({ local: true, offset: true });
const text = z
  .string()
  .nullish()
  .transform((value) => value ?? "");
export const slipSchema = z.object({
  id: z.uuid(),
  payrollRunId: z.uuid(),
  periodStart: date,
  periodEnd: date,
  employeeId: z.uuid(),
  employeeName: text,
  staffNumber: text,
  department: text,
  designation: text,
  basicSalary: amount,
  totalAllowances: amount,
  totalAdditions: amount,
  grossPay: amount,
  totalReliefs: amount,
  taxableIncome: amount,
  ssnitEmployeeContribution: amount,
  ssnitEmployerContribution: amount,
  tier2Contribution: amount,
  payeTax: amount,
  totalDeductions: amount,
  netPay: amount,
  monthlySalary: amount,
  pensionablePay: amount,
  tier3Contribution: amount,
  otherTaxablePay: amount,
  bonus: amount,
  bonusAtSpecialRate: amount,
  bonusTax: amount,
  overtimeAtSpecialRate: amount,
  overtimeTax: amount,
  periodDays: z.number().int().nonnegative(),
  paidDays: z.number().int().nonnegative(),
  unpaidLeaveDays: z.number().int().nonnegative(),
  /** Set on the final pay of someone who has left. */
  leftOn: date.nullish().transform((value) => value ?? null),
  lineItems: z.array(
    z.object({ description: text, type: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]), amount }),
  ),
});
export const slipsSchema = z.object({
  pageIndex: z.number().int().positive(),
  pageCount: z.number().int().nonnegative(),
  totalRecordCount: z.number().int().nonnegative(),
  data: z.array(slipSchema),
});
export type Payslip = z.infer<typeof slipSchema>;
