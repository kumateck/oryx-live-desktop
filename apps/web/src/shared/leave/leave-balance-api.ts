import { z } from "zod";
import { api } from "@/shared/api/base-api";

export const leaveBalancePermissions = {
  view: "CanViewLeaveBalances", adjust: "CanAdjustLeaveBalance", open: "CanSetOpeningLeaveBalances",
  addEntitlement: "CanCreateLeaveEntitlement", editEntitlement: "CanEditLeaveEntitlement",
} as const;
export const leaveRulesPermissions = { view: "CanViewLeaveRules", manage: "CanManageLeaveRules" } as const;
export const ownLeavePermission = "CanViewOwnLeave";
export const requestOwnLeavePermission = "CanRequestOwnLeave";

const list = <T extends z.ZodType>(row: T) => z.array(row).nullish().transform((value) => value ?? []);
const text = z.string().nullish().transform((value) => value?.trim() || null);
const optional = z.number().nullish().transform((value) => value ?? null);

export enum LeaveLineKind {
  Opening,
  Given,
  CarriedIn,
  Taken,
  Returned,
  Adjusted,
  CarriedOut,
  Lapsed,
}
export const leaveLineKinds = ["Starting balance", "Days given", "Carried in", "Leave requested", "Days returned", "Changed by HR", "Carried to next year", "Expired"];
export enum LeaveGrant {
  FullYear,
  MonthlyShare,
}

const balance = z.object({
  employeeId: z.string(), employeeName: text.transform((value) => value ?? "Unnamed employee"), staffNumber: text, department: text, designation: text,
  year: z.number().int(), daysPerYear: z.number(), allowed: z.number(), used: z.number(), waiting: z.number(), closed: z.number(), balance: z.number(), confirmed: z.boolean(),
});
export const balancesSchema = list(balance);
export const statementSchema = z.object({
  balance, yearStart: z.string(), yearEnd: z.string(), carriedLeft: z.number(), carriedUntil: text, years: list(z.number().int()), entitlementId: text,
  lines: list(z.object({ id: z.string(), recordedAt: z.string(), date: z.string(), kind: z.enum(LeaveLineKind), days: z.number(), balance: z.number(), note: text, leaveRequestId: text, recordedBy: text })),
});
export const myLeaveSchema = z.object({
  isEmployee: z.boolean(), statement: statementSchema.nullish().transform((value) => value ?? null),
  requests: list(z.object({ id: z.string(), leaveType: text, category: z.number().int(), startDate: z.string(), endDate: z.string(), status: z.number().int(), days: z.number() })),
});
export const ownLeaveTypesSchema = list(z.object({ id: z.string(), name: text.transform((value) => value ?? "Unnamed leave type") }));
const grade = z.object({ level: z.number().int(), daysPerYear: optional, carryOverDays: optional, carryOverMonths: optional });
export const leaveRulesSchema = z.object({
  saved: z.boolean(), grant: z.enum(LeaveGrant), yearStartMonth: z.number().int(), minimumDays: z.number().int(), carryOverDays: optional, carryOverMonths: optional, yearStartFixed: z.boolean(), grades: list(grade),
});
export type LeaveBalance = z.output<typeof balance>;
export type LeaveStatement = z.output<typeof statementSchema>;
export type LeaveLine = LeaveStatement["lines"][number];
export type MyLeaveRequest = z.output<typeof myLeaveSchema>["requests"][number];
export type LeaveRules = z.output<typeof leaveRulesSchema>;
export interface OwnLeaveBody { leaveTypeId: string; startDate: string; endDate: string; justification: string; contactPerson: string; contactPersonNumber: string }
export interface OpeningBalance { staffNumber: string; days: number }

/** A leave year that starts in January is named by its year, any other by both years it touches. */
export const leaveYearLabel = (year: number, yearStart: string): string => yearStart.slice(5, 7) === "01" ? String(year) : `${year}/${String((year + 1) % 100).padStart(2, "0")}`;
export const signedDays = (days: number): string => days > 0 ? `+${days}` : String(days);
export const daysText = (days: number): string => `${days} ${Math.abs(days) === 1 ? "day" : "days"}`;

interface BalancePage { data?: z.input<typeof balancesSchema>; pageIndex?: number; totalRecordCount?: number }
const desk = { Module: "HR Management", SubModule: "Leave Balances" }, own = { Module: "HR Management", SubModule: "My Leave" }, rules = { Module: "Settings", SubModule: "Leave Rules" };
const balances = { type: "LeaveBalances", id: "all" } as const, ruleTag = { type: "LeaveBalances", id: "rules" } as const;
// A request, its approval and its recall all move the balance, so both are read again together.
const shown = [balances, { type: "leave-request", id: "LIST" }] as const;
const asked = (_result: unknown, error: unknown) => error ? [] : [...shown];
const moved = (_result: unknown, error: unknown) => error ? [] : [balances, { type: "employee" as const, id: "LIST" }];
export const leaveBalanceApi = api.injectEndpoints({
  endpoints: (build) => ({
    leaveBalances: build.query<BalancePage, { page: number; pageSize: number; searchQuery?: string; departmentId?: string; unconfirmedOnly?: boolean }>({ query: (params) => ({ url: "/api/v1/leave-balance", params, headers: desk }), providesTags: [...shown] }),
    leaveStatement: build.query<z.input<typeof statementSchema>, { employeeId: string; year?: number }>({ query: ({ employeeId, year }) => ({ url: `/api/v1/leave-balance/${encodeURIComponent(employeeId)}`, ...(year === undefined ? {} : { params: { year } }), headers: desk }), providesTags: [...shown] }),
    adjustLeaveBalance: build.mutation<void, { employeeId: string; days: number; reason: string }>({ query: ({ employeeId, ...body }) => ({ url: `/api/v1/leave-balance/${encodeURIComponent(employeeId)}/adjustment`, method: "POST", body, headers: desk }), invalidatesTags: moved }),
    setOpeningLeaveBalances: build.mutation<number, OpeningBalance[]>({ query: (rows) => ({ url: "/api/v1/leave-balance/opening", method: "PUT", body: { balances: rows }, headers: desk }), invalidatesTags: moved }),
    setLeaveDaysPerYear: build.mutation<void, { entitlementId: string | null; employeeId: string; year: number; daysAllowed: number }>({
      query: ({ entitlementId, ...body }) => ({ url: entitlementId ? `/api/v1/leave-entitlement/${encodeURIComponent(entitlementId)}` : "/api/v1/leave-entitlement", method: entitlementId ? "PUT" : "POST", body, headers: desk }),
      invalidatesTags: (result, error) => error ? [] : [...moved(result, error), { type: "leave-entitlement", id: "LIST" }],
    }),
    leaveRules: build.query<z.input<typeof leaveRulesSchema>, void>({ query: () => ({ url: "/api/v1/leave-rules", headers: rules }), providesTags: [ruleTag] }),
    saveLeaveRules: build.mutation<void, LeaveRules>({ query: (body) => ({ url: "/api/v1/leave-rules", method: "PUT", body, headers: rules }), invalidatesTags: (result, error) => error ? [] : [ruleTag, ...moved(result, error)] }),
    myLeave: build.query<z.input<typeof myLeaveSchema>, { year?: number }>({ query: (params) => ({ url: "/api/v1/my-leave", params, headers: own }), providesTags: [...shown] }),
    ownLeaveTypes: build.query<z.input<typeof ownLeaveTypesSchema>, void>({ query: () => ({ url: "/api/v1/my-leave/types", headers: own }), keepUnusedDataFor: 0 }),
    requestOwnLeave: build.mutation<string, OwnLeaveBody>({ query: (body) => ({ url: "/api/v1/my-leave", method: "POST", body, headers: own }), invalidatesTags: asked }),
    cancelOwnLeave: build.mutation<void, string>({ query: (id) => ({ url: `/api/v1/my-leave/${encodeURIComponent(id)}/cancel`, method: "PUT", headers: own }), invalidatesTags: asked }),
  }),
});
