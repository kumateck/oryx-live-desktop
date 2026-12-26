import { z } from "zod";
import { api } from "@/shared/api/base-api";
import { amount, named, peopleSchema, rowsOf, text } from "./hr-records";

export const ownLoanPermissions = { view: "CanViewOwnLoans", ask: "CanRequestOwnLoan" } as const;
export const loanPermissions = {
  view: "CanViewStaffLoans", add: "CanCreateStaffLoan", approve: "CanApproveStaffLoan", reject: "CanRejectStaffLoan", cancel: "CanCancelStaffLoan", payOut: "CanPayOutStaffLoan",
  plan: "CanChangeStaffLoanPlan", repay: "CanRecordStaffLoanRepayment", removeRepayment: "CanDeleteStaffLoanRepayment", writeOff: "CanWriteOffStaffLoan",
} as const;
export const loanRulesPermissions = { view: "CanViewStaffLoanRules", manage: "CanManageStaffLoanRules" } as const;

export enum LoanKind {
  Loan,
  Advance,
}
export enum LoanStatus {
  Waiting,
  Approved,
  PaidOut,
  Rejected,
  Cancelled,
  WrittenOff,
}
export enum LoanStage {
  Waiting,
  ToPay,
  Repaying,
  Closed,
}
export enum LoanMonthState {
  Planned,
  InPayroll,
  Taken,
}
export const loanKindLabels = ["Loan", "Salary advance"] as const;
export const loanKindChoices = loanKindLabels.map((label, value) => ({ value: String(value), label }));
export const loanMonthLabels = ["Planned", "In a payroll waiting for approval", "Taken from pay"] as const;
const statusLabels = ["Waiting for a decision", "Approved, not paid out", "Being paid back", "Rejected", "Cancelled", "Written off"] as const;
export const loanStatusLabel = (loan: Pick<LoanRow, "status" | "balance">): string => loan.status === LoanStatus.PaidOut && loan.balance <= 0 ? "Paid back" : statusLabels[loan.status];
export const isLoanOpen = (loan: Pick<LoanRow, "status" | "balance">): boolean => loan.status === LoanStatus.Waiting || loan.status === LoanStatus.Approved || (loan.status === LoanStatus.PaidOut && loan.balance > 0);

const row = z.object({
  id: z.string(), employeeName: named("Unnamed employee"), staffNumber: text, department: text, kind: z.enum(LoanKind), status: z.enum(LoanStatus),
  amount: z.number(), months: z.number().int(), repaid: z.number(), balance: z.number(), requestedAt: z.string(),
});
export const loanSchema = row.extend({
  isMine: z.boolean(), isMyEntry: z.boolean(), isMyApproval: z.boolean(), requestedBy: text, reason: text, decidedAt: text, decidedBy: text, decisionNote: text,
  paidOutOn: text, paidOutBy: text, paymentReference: text, planReason: text, writtenOff: amount, closedAt: text, closedBy: text, closeReason: text, inPayroll: z.number(),
  plan: rowsOf(z.object({ month: z.string(), amount: z.number(), state: z.enum(LoanMonthState) })),
  repayments: rowsOf(z.object({ id: z.string(), amount: z.number(), paidOn: z.string(), reference: text, recordedBy: text })),
});
export const loansPageSchema = z.object({ totalRecordCount: z.number().int(), data: rowsOf(row) });
export const loanRulesSchema = z.object({ loanMonthsOfSalary: z.number(), longestMonths: z.number().int(), advancePercent: z.number(), monthlyPercent: z.number(), serviceMonths: z.number().int() });
export const loanOptionsSchema = z.object({ people: peopleSchema, rules: loanRulesSchema });
export const myLoansSchema = z.object({ isEmployee: z.boolean(), blocked: text, largestLoan: z.number(), largestAdvance: z.number(), largestMonth: z.number(), longestMonths: z.number().int(), loans: rowsOf(loanSchema) });
export type LoanRow = z.output<typeof row>;
export type StaffLoan = z.output<typeof loanSchema>;
export type LoanMonth = StaffLoan["plan"][number];
export type LoanRepayment = StaffLoan["repayments"][number];
export type LoanRules = z.output<typeof loanRulesSchema>;
export type MyLoans = z.output<typeof myLoansSchema>;
export interface LoanAsk { kind: LoanKind; amount: number; months: number; reason: string }

const own = { Module: "HR Management", SubModule: "My Loans" }, desk = { Module: "HR Management", SubModule: "Staff Loans" }, settings = { Module: "Settings", SubModule: "Staff Loan Rules" };
const all = { type: "StaffLoans", id: "all" } as const, rules = { type: "StaffLoans", id: "rules" } as const;
const root = "/api/v1/staff-loans", url = (id: string, step: string) => `${root}/${encodeURIComponent(id)}/${step}`;
const changed = (_result: unknown, error: unknown) => error ? [] : [all];
// The months of a loan are payroll deductions, so the pay page and leavers change with them.
const planned = (_result: unknown, error: unknown) => error ? [] : [all, "EmployeeCompensation" as const, "Leavers" as const];
export const staffLoansApi = api.injectEndpoints({
  endpoints: (build) => ({
    myLoans: build.query<z.input<typeof myLoansSchema>, void>({ query: () => ({ url: "/api/v1/my-loans", headers: own }), keepUnusedDataFor: 0, providesTags: [all] }),
    askForLoan: build.mutation<string, LoanAsk>({ query: (body) => ({ url: "/api/v1/my-loans", method: "POST", body, headers: own }), invalidatesTags: changed }),
    withdrawLoan: build.mutation<void, string>({ query: (id) => ({ url: `/api/v1/my-loans/${encodeURIComponent(id)}/withdraw`, method: "PUT", headers: own }), invalidatesTags: changed }),
    staffLoans: build.query<z.input<typeof loansPageSchema>, { stage: LoanStage; page: number; pageSize: number; searchQuery?: string }>({ query: (params) => ({ url: root, params, headers: desk }), keepUnusedDataFor: 0, providesTags: [all] }),
    staffLoan: build.query<z.input<typeof loanSchema>, string>({ query: (id) => ({ url: `${root}/${encodeURIComponent(id)}`, headers: desk }), keepUnusedDataFor: 0, providesTags: [all] }),
    staffLoanOptions: build.query<z.input<typeof loanOptionsSchema>, void>({ query: () => ({ url: `${root}/options`, headers: desk }), keepUnusedDataFor: 0 }),
    createStaffLoan: build.mutation<string, LoanAsk & { employeeId: string }>({ query: (body) => ({ url: root, method: "POST", body, headers: desk }), invalidatesTags: changed }),
    decideStaffLoan: build.mutation<void, { id: string; decision: "approve" | "reject" | "cancel"; note: string }>({ query: ({ id, decision, note }) => ({ url: url(id, decision), method: "PUT", body: { note }, headers: desk }), invalidatesTags: changed }),
    payOutStaffLoan: build.mutation<void, { id: string; paidOn: string; firstMonth: string; reference: string }>({ query: ({ id, ...body }) => ({ url: url(id, "pay-out"), method: "PUT", body, headers: desk }), invalidatesTags: planned }),
    changeStaffLoanPlan: build.mutation<void, { id: string; firstMonth: string; months: number; reason: string }>({ query: ({ id, ...body }) => ({ url: url(id, "plan"), method: "PUT", body, headers: desk }), invalidatesTags: planned }),
    recordLoanRepayment: build.mutation<string, { id: string; amount: number; paidOn: string; reference: string }>({ query: ({ id, ...body }) => ({ url: url(id, "repayments"), method: "POST", body, headers: desk }), invalidatesTags: planned }),
    deleteLoanRepayment: build.mutation<void, { id: string; repaymentId: string }>({ query: ({ id, repaymentId }) => ({ url: url(id, `repayments/${encodeURIComponent(repaymentId)}`), method: "DELETE", headers: desk }), invalidatesTags: planned }),
    writeOffStaffLoan: build.mutation<void, { id: string; note: string }>({ query: ({ id, note }) => ({ url: url(id, "write-off"), method: "PUT", body: { note }, headers: desk }), invalidatesTags: planned }),
    staffLoanRules: build.query<z.input<typeof loanRulesSchema>, void>({ query: () => ({ url: `${root}/rules`, headers: settings }), providesTags: [rules] }),
    saveStaffLoanRules: build.mutation<void, LoanRules>({ query: (body) => ({ url: `${root}/rules`, method: "PUT", body, headers: settings }), invalidatesTags: (_result, error) => error ? [] : [rules, all] }),
  }),
});
